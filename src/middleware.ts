import { createClient } from "@/lib/supabase-server"
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { isAdminEmail } from "@/lib/admin-access"
import { duplicateDealPackageSlug } from "@/lib/deal-package-map"

// Old WordPress site URLs (still indexed by Google) → new site pages
const WP_REDIRECTS: Record<string, string> = {
  "/about-us": "/about",
  "/contact-us": "/contact",
  "/faqs": "/faq",
  "/honeymoon-safaris": "/honeymoon-packages",
  "/kenya-safaris": "/kenya-tours",
  "/kenya-safaris-budget-camping": "/kenya-tours",
  "/kenya-lodge-safaris": "/kenya-tours",
  "/tanzania-safaris": "/tanzania-tours",
  "/combined-kenya-tanzania-safaris": "/holiday-packages",
  "/category/travel-guide": "/travel-guide",
  "/travelers-information": "/travel-guide",
  "/destination": "/holiday-packages",
  "/destinations/kenya": "/kenya-tours",
  "/destinations/mt-kenya-climbing": "/mountain-trekking",
  "/destinations/mt-kilimanjaro-climbing": "/mountain-trekking",
  "/destinations/combined-kenya-tanzania-safaris": "/holiday-packages",
  "/home": "/",
  "/index.html": "/",
  "/trip-listing": "/holiday-packages",
  "/trip-search-result": "/holiday-packages",
  "/trip-types": "/holiday-packages",
  "/enquiry-thank-you-page": "/contact",
  "/thank-you": "/contact",
  "/checkout": "/",
  "/wishlist": "/",
  "/wp-travel-engine-cart": "/",
  "/wp-travel-engine-checkout": "/",
  "/a-guide-to-rocky-mountain-vacations": "/travel-guide",
}

// Specific old trip URLs still cited by external pages and old backlinks.
// Send each one to the closest matching live safari instead of the generic
// listing so visitors (and search engines) land on a relevant page.
const LEGACY_TRIP_REDIRECTS: Record<string, string> = {
  "/trip/8-days-maasai-mara": "/holiday-packages/mara-nakuru-naivasha-amboseli-8-days-group",
  "/trip/7-days-kenya-safari-masai-mara-nakuru-naivasha-amboseli-tour":
    "/holiday-packages/ultimate-kenya-safari",
  "/trip/8-days-maasai-mara-serengeti-ngorongoro-safari":
    "/holiday-packages/8-days-kenya-tanzania-group-safari",
}

function wpRedirect(path: string): string | null {
  if (path === "/trip" || path.startsWith("/trip/")) {
    const lower = path.toLowerCase()
    const exact = LEGACY_TRIP_REDIRECTS[lower]
    if (exact) return exact
    if (lower.includes("honeymoon")) return "/honeymoon-packages"
    if (lower.includes("kilimanjaro") || lower.includes("mountain")) return "/mountain-trekking"
    if (lower.includes("beach")) return "/beach-holidays"
    return "/holiday-packages"
  }
  if (path.startsWith("/packages/") || path === "/packages") return "/holiday-packages"
  if (path.startsWith("/trip-tag/")) return "/holiday-packages"
  if (path.startsWith("/author/")) return "/travel-guide"
  if (path.startsWith("/wp-")) return "/"
  if (path === "/blog" || path.startsWith("/blog/")) return "/travel-guide"
  return WP_REDIRECTS[path] ?? null
}

/**
 * Carry the session cookies Supabase refreshed during `getUser()` onto a
 * redirect response. Without this the rotated refresh token is thrown away,
 * the browser keeps a stale one, and the next request bounces the user back
 * to /sign-in even though they are still signed in.
 */
function withSessionCookies(
  response: NextResponse,
  supabaseResponse: NextResponse
): NextResponse {
  supabaseResponse.cookies.getAll().forEach((cookie) => response.cookies.set(cookie))
  return response
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname
  const barePath = path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path

  // Old WordPress site URLs → current pages (Google still links to them)
  const wpDest = wpRedirect(barePath)
  if (wpDest) {
    const url = request.nextUrl.clone()
    url.pathname = wpDest
    return NextResponse.redirect(url, 308)
  }

  // Duplicate deal URLs consolidate onto the richer holiday package page
  if (barePath.startsWith("/deals/")) {
    const dealSlug = barePath.slice("/deals/".length).toLowerCase()
    const packageSlug = duplicateDealPackageSlug(dealSlug)
    if (packageSlug) {
      const url = request.nextUrl.clone()
      url.pathname = `/holiday-packages/${packageSlug}`
      return NextResponse.redirect(url, 308)
    }
  }

  // Canonical lowercase paths (Google sometimes indexes capitalized URLs)
  if (path !== path.toLowerCase()) {
    const url = request.nextUrl.clone()
    url.pathname = path.toLowerCase()
    return NextResponse.redirect(url, 308)
  }

  // Public routes need no auth work
  if (!path.startsWith("/admin") && !path.startsWith("/api/admin")) {
    return NextResponse.next()
  }

  const { supabase, supabaseResponse } = createClient(request)

  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Protect admin pages
  if (path.startsWith("/admin") && !user) {
    const url = request.nextUrl.clone()
    url.pathname = "/sign-in"
    return withSessionCookies(NextResponse.redirect(url), supabaseResponse)
  }

  // Admin email allowlist — deny anyone not in ADMIN_EMAILS
  if (path.startsWith("/admin") && user && path !== "/admin/denied" && !isAdminEmail(user.email)) {
    const url = request.nextUrl.clone()
    url.pathname = "/admin/denied"
    return withSessionCookies(NextResponse.redirect(url), supabaseResponse)
  }

  // If the account has a verified authenticator, require the 6-digit code step
  // before letting the session into the admin panel.
  const mfaPages = ["/admin/verify-mfa", "/admin/enroll-mfa", "/admin/denied"]
  if (path.startsWith("/admin") && user && !mfaPages.includes(barePath)) {
    const { data: aals } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
    if (aals?.nextLevel === "aal2" && aals.currentLevel !== "aal2") {
      const url = request.nextUrl.clone()
      url.pathname = "/admin/verify-mfa"
      return withSessionCookies(NextResponse.redirect(url), supabaseResponse)
    }
  }

  // Protect admin API routes
  if (path.startsWith("/api/admin") && !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  if (path.startsWith("/api/admin") && user && !isAdminEmail(user.email)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  // Enforce the second factor on admin APIs too. The page gate above only
  // protects /admin UI routes; without this a password-only (aal1) session
  // could call /api/admin/* directly even when MFA is enrolled. The
  // mfa-factor route is exempt because the enrolment screen needs it to clean
  // up an unverified factor; that route only allows deleting the caller's own
  // unverified factor and never a verified one.
  if (path.startsWith("/api/admin") && barePath !== "/api/admin/mfa-factor") {
    const { data: aals } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
    if (aals?.nextLevel === "aal2" && aals.currentLevel !== "aal2") {
      return NextResponse.json({ error: "MFA verification required" }, { status: 403 })
    }
  }

  // CSRF protection for mutation API routes
  if (path.startsWith("/api/admin") && ["POST", "PUT", "DELETE", "PATCH"].includes(request.method)) {
    const origin = request.headers.get("origin")
    const host = request.headers.get("host")

    if (origin) {
      try {
        const originHost = new URL(origin).hostname
        if (originHost !== host && !originHost.endsWith(".vercel.app") && originHost !== "localhost") {
          return NextResponse.json({ error: "Forbidden" }, { status: 403 })
        }
      } catch {
        return NextResponse.json({ error: "Invalid origin" }, { status: 403 })
      }
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon\\.ico|.*\\..*).*)"],
}
