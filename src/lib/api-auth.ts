import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { isAdminEmail } from "@/lib/admin-access"

/**
 * Resolve the signed-in admin for an admin API route.
 *
 * Middleware already blocks unauthenticated requests, but every admin route
 * calls this as defence in depth. Returns null unless the caller is:
 *  - signed in with a valid Supabase user,
 *  - on the ADMIN_EMAILS allowlist, and
 *  - at MFA assurance level aal2 when they have a verified authenticator
 *    enrolled (a password-only aal1 session must never reach admin data).
 */
export async function requireUser(_request?: Request) {
  void _request
  const cookieStore = await cookies()

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Called from a Server Component — ignore
          }
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user || !isAdminEmail(user.email)) return null

  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
  if (aal?.nextLevel === "aal2" && aal.currentLevel !== "aal2") return null

  return user
}
