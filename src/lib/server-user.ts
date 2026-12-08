import { cookies } from "next/headers"
import { createServerClient } from "@supabase/ssr"
import type { User } from "@supabase/supabase-js"

/**
 * Resolve the signed-in user on the server (Server Components / layouts).
 *
 * The middleware has already validated the session and refreshed it when
 * needed, so this reuses those cookies to hand the admin shell a known user.
 * That removes the client-side "is the cookie readable yet?" window that used
 * to bounce an authenticated admin back to /sign-in on the first render.
 */
export async function getServerUser(): Promise<User | null> {
  const cookieStore = await cookies()

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) => {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Server Components cannot write cookies. The middleware already
            // persists any refresh, so this is safe to ignore here.
          }
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  return user
}
