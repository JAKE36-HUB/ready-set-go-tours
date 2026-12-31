import { NextRequest, NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabase-admin"
import { rateLimit, verifyOrigin, tooManyRequests, badRequest, sanitizeString } from "@/lib/security"
import { createLead, identifyVisitor } from "@/lib/leads/create"

export const dynamic = "force-dynamic"

const MAX_FIELD = 500

export async function POST(req: NextRequest) {
  try {
    if (!verifyOrigin(req)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"
    if (!rateLimit(`popup-lead:${ip}`, 10, 60_000)) {
      return tooManyRequests()
    }

    const body = await req.json()
    const { popup_id, popup_name, variant, name, phone, email, country, destination, travel_date, budget, adults, children, message, source, utm_campaign, page } = body

    if (!popup_id) return badRequest("Missing popup_id")

    const s = (v: unknown) => sanitizeString(v, MAX_FIELD)

    if (email) {
      if (!rateLimit(`popup-lead-email:${s(email).toLowerCase()}`, 3, 10 * 60 * 1000)) {
        return tooManyRequests()
      }
    }

    const sb = getSupabaseAdmin()

    const { data: popupLead, error } = await sb
      .from("popup_leads")
      .insert({
        popup_id: Number(popup_id),
        popup_name: s(popup_name),
        variant: s(variant) || "A",
        name: s(name),
        phone: s(phone),
        email: s(email),
        country: s(country),
        destination: s(destination),
        travel_date: s(travel_date),
        budget: s(budget),
        adults: s(adults),
        children: s(children),
        message: s(message),
        source: s(source),
        utm_campaign: s(utm_campaign),
        page: s(page),
      })
      .select("id")
      .single()

    if (error) {
      console.error("POST /api/popup/lead failed:", error.message)
      return NextResponse.json({ error: "Internal error" }, { status: 500 })
    }

    await sb.from("popup_events").insert({
      popup_id: Number(popup_id),
      variant: s(variant) || "A",
      event_type: "conversion",
      page: s(page),
      session_id: s(body.session_id),
      source: s(source),
      utm_campaign: s(utm_campaign),
    })

    await createLead(sb, {
      name,
      phone,
      email,
      country,
      destination,
      travel_date,
      budget,
      adults,
      children,
      message,
      source: "popup_lead",
      page: s(page),
      utm_campaign,
      popup_lead_id: popupLead?.id,
    })

    if (s(email)) {
      await identifyVisitor(sb, body.session_id, s(email).toLowerCase())
    }

    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error("POST /api/popup/lead failed:", e)
    return NextResponse.json({ error: "Internal error" }, { status: 500 })
  }
}
