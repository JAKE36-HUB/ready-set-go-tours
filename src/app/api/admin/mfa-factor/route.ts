import { NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"
import { createServerClient } from "@supabase/ssr"
import { requireUser } from "@/lib/api-auth"
import { badRequest, verifyOrigin } from "@/lib/security"

export const dynamic = "force-dynamic"

const ID_RE = /^[0-9a-fA-F-]{20,64}$/

/**
 * Remove an admin's own *unverified* MFA factor (used by the enrolment screen
 * to cancel an unfinished setup). Verified factors are removed in the security
 * page through Supabase's own `mfa.unenroll`, which requires an aal2 session
 * and a fresh authenticator code — never through this service-role endpoint.
 */
export async function DELETE(req: NextRequest) {
  if (!verifyOrigin(req)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const user = await requireUser(req)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  let body: { userId?: string; factorId?: string }
  try {
    body = await req.json()
  } catch {
    return badRequest()
  }

  const userId = (body.userId || "").trim()
  const factorId = (body.factorId || "").trim()
  if (!userId || !factorId) return badRequest("userId and factorId are required")
  if (!ID_RE.test(userId) || !ID_RE.test(factorId)) return badRequest("Invalid factor")
  if (userId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !anonKey || !key) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 500 })
  }

  // Confirm the factor belongs to the caller and is still unverified.
  const cookieStore = await cookies()
  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
        } catch {
          // Route handler cannot always write cookies; the middleware refreshes them.
        }
      },
    },
  })
  const { data: factors, error: listError } = await supabase.auth.mfa.listFactors()
  const factor = factors?.all?.find((f) => f.id === factorId)
  if (listError || !factor) {
    return NextResponse.json({ error: "Factor not found" }, { status: 404 })
  }
  if (factor.status !== "unverified") {
    return NextResponse.json(
      { error: "Verified factors must be removed from the security page with a verification code." },
      { status: 403 }
    )
  }

  const res = await fetch(`${url}/auth/v1/admin/users/${encodeURIComponent(userId)}/factors/${encodeURIComponent(factorId)}`, {
    method: "DELETE",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
    },
  })

  if (!res.ok) {
    return NextResponse.json(
      { error: `Could not remove the factor (${res.status})` },
      { status: res.status }
    )
  }

  return NextResponse.json({ ok: true })
}
