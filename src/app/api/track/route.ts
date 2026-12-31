import { NextRequest, NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabase-admin"
import { rateLimit, badRequest, tooManyRequests, sanitizeString, verifyOrigin } from "@/lib/security"

// Match the analytics cap so an idle tab cannot record an overnight visit.
const MAX_DURATION_SECONDS = 30 * 60

export async function POST(req: NextRequest) {
  try {
    if (!verifyOrigin(req)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"
    if (!rateLimit(`track:${ip}`, 60, 60_000)) {
      return tooManyRequests()
    }

    const body = await req.json()
    const { session_id, page, referrer, user_agent, duration } = body

    if (!session_id || !page) {
      return badRequest("Missing required fields")
    }

    const cleanSessionId = sanitizeString(session_id, 100)
    const cleanPage = sanitizeString(page, 500)
    const cleanReferrer = sanitizeString(referrer, 500)
    const cleanUserAgent = sanitizeString(user_agent, 500)
    const cleanDuration =
      typeof duration === "number" && Number.isFinite(duration)
        ? Math.min(Math.max(0, Math.floor(duration)), MAX_DURATION_SECONDS)
        : 0

    const country = req.headers.get("x-vercel-ip-country") || ""
    const city = req.headers.get("x-vercel-ip-city") || ""

    const now = new Date()
    const startOfUtcDay = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
    ).toISOString()

    const sb = getSupabaseAdmin()

    // One row per visitor, page and UTC day. Scoping to today keeps a visitor
    // returning tomorrow as a fresh view, and limit(1) tolerates duplicate rows
    // left behind by the old .single() lookup instead of inserting every beat.
    const { data: existing } = await sb
      .from("visitors")
      .select("id, duration_seconds")
      .eq("session_id", cleanSessionId)
      .eq("page", cleanPage)
      .gte("entered_at", startOfUtcDay)
      .order("last_active_at", { ascending: false })
      .limit(1)
      .maybeSingle()

    if (existing) {
      await sb
        .from("visitors")
        .update({
          last_active_at: now.toISOString(),
          duration_seconds: Math.max(
            Number(existing.duration_seconds) || 0,
            cleanDuration
          ),
        })
        .eq("id", existing.id)
    } else {
      await sb
        .from("visitors")
        .insert({
          session_id: cleanSessionId,
          page: cleanPage,
          referrer: cleanReferrer,
          user_agent: cleanUserAgent,
          ip,
          country,
          city,
          entered_at: now.toISOString(),
          last_active_at: now.toISOString(),
          duration_seconds: cleanDuration,
        })
    }

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: "Internal error" }, { status: 500 })
  }
}
