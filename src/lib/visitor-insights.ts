/**
 * Shared types and page classification for visitor interest analytics.
 *
 * The admin Visitors dashboard groups raw page views into the things a
 * prospective traveller actually researches: safari packages, honeymoon
 * packages, deals, destination landing pages and top-level listing pages.
 *
 * This module is intentionally free of server-only imports so both the admin
 * API route and the client dashboard can use it.
 */

export type InterestKind =
  | "safari"
  | "honeymoon"
  | "deal"
  | "destination"
  | "category"
  | "content"
  | "other"

/** Kinds that count as travel research and appear in the interest ranking. */
export const INTEREST_KINDS: InterestKind[] = [
  "safari",
  "honeymoon",
  "deal",
  "destination",
  "category",
]

export function isInterestKind(kind: InterestKind): boolean {
  return INTEREST_KINDS.includes(kind)
}

export interface ClassifiedPage {
  key: string
  kind: InterestKind
  label: string
  href?: string
  slug?: string
}

export interface InterestItem {
  key: string
  kind: InterestKind
  label: string
  href?: string
  /** Page views in the selected range. */
  views: number
  /** Distinct visitor sessions that viewed this page in the range. */
  sessions: number
  /** Sum of time spent across all views of this page, in seconds. */
  totalSeconds: number
  /** Average time per view, in seconds. */
  avgSeconds: number
  lastSeen: string
  /** Views in the last 7 days. */
  views7: number
  /** Views in the 7 days before that. */
  viewsPrev7: number
  /** Change against the previous 7 days. Null when there was no prior data. */
  trendPct: number | null
}

export interface InterestDailyPoint {
  /** UTC date, YYYY-MM-DD. */
  date: string
  views: number
  sessions: number
}

export interface InterestKindTotal {
  kind: InterestKind
  views: number
  sessions: number
}

export interface VisitorStats {
  sessions: number
  views: number
  productViews: number
  interestSessions: number
  avgSessionSeconds: number
  avgInterestSeconds: number
  /** Average number of package/destination pages per researching visitor. */
  productPagesPerSession: number
}

export interface VisitorRow {
  id: number
  session_id: string
  page: string
  referrer: string
  user_agent: string
  ip: string
  country: string
  city: string
  entered_at: string
  last_active_at: string
  duration_seconds: number
}

export interface VisitorsResponse {
  rangeDays: number
  rangeStart: string
  generatedAt: string
  truncated: boolean
  stats: VisitorStats
  interest: InterestItem[]
  byKind: InterestKindTotal[]
  daily: InterestDailyPoint[]
  visitors: VisitorRow[]
}

const STATIC_PAGES: Record<
  string,
  { kind: InterestKind; label: string }
> = {
  "/holiday-packages": { kind: "category", label: "All safari packages" },
  "/honeymoon-packages": { kind: "category", label: "Honeymoon packages" },
  "/deals": { kind: "category", label: "Deals & offers" },
  "/kenya-tours": { kind: "destination", label: "Kenya safaris" },
  "/tanzania-tours": { kind: "destination", label: "Tanzania safaris" },
  "/mountain-trekking": { kind: "destination", label: "Mountain trekking" },
  "/beach-holidays": { kind: "destination", label: "Beach holidays" },
  "/services": { kind: "content", label: "Services" },
  "/travel-guide": { kind: "content", label: "Travel guide" },
  "/gallery": { kind: "content", label: "Gallery" },
  "/about": { kind: "other", label: "About" },
  "/contact": { kind: "other", label: "Contact" },
  "/faq": { kind: "other", label: "FAQ" },
  "/plan-my-safari": { kind: "other", label: "Plan my safari" },
  "/lipa-mdogo-mdogo": { kind: "other", label: "Lipa Mdogo Mdogo" },
  "/testimonials": { kind: "other", label: "Testimonials" },
  "/privacy-policy": { kind: "other", label: "Privacy policy" },
}

function humanize(slug: string): string {
  return slug
    .replace(/-/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase())
}

/**
 * Turn a tracked pathname into the product/destination it represents.
 * Unknown pages are classified as "other" so they are counted but never
 * presented as travel demand.
 */
export function classifyPage(rawPage: string | null | undefined): ClassifiedPage {
  const path =
    (rawPage || "/").split("?")[0].split("#")[0].replace(/\/+$/, "") || "/"

  if (path === "/") {
    return { key: "other:/", kind: "other", label: "Home" }
  }

  const staticPage = STATIC_PAGES[path]
  if (staticPage) {
    return {
      key: `${staticPage.kind}:${path}`,
      kind: staticPage.kind,
      label: staticPage.label,
      href: path,
    }
  }

  const match = path.match(
    /^\/(holiday-packages|honeymoon-packages|deals|services|travel-guide)\/([^/]+)$/
  )

  if (match) {
    const [, section, rawSlug] = match
    const slug = decodeURIComponent(rawSlug)

    if (section === "holiday-packages") {
      return {
        key: `safari:${slug}`,
        kind: "safari",
        label: humanize(slug),
        href: path,
        slug,
      }
    }
    if (section === "honeymoon-packages") {
      return {
        key: `honeymoon:${slug}`,
        kind: "honeymoon",
        label: humanize(slug),
        href: path,
        slug,
      }
    }
    if (section === "deals") {
      return {
        key: `deal:${slug}`,
        kind: "deal",
        label: humanize(slug),
        href: path,
        slug,
      }
    }
    return {
      key: `content:${path}`,
      kind: "content",
      label: humanize(slug),
      href: path,
    }
  }

  return { key: `other:${path}`, kind: "other", label: path, href: path }
}

export const INTEREST_KIND_LABELS: Record<InterestKind, string> = {
  safari: "Safari",
  honeymoon: "Honeymoon",
  deal: "Deal",
  destination: "Destination",
  category: "Category",
  content: "Content",
  other: "Other",
}

export function formatDuration(seconds: number): string {
  const value = Math.max(0, Math.round(seconds))
  if (value < 60) return `${value}s`
  const minutes = Math.floor(value / 60)
  const remainder = value % 60
  if (minutes < 60) return `${minutes}m ${remainder}s`
  const hours = Math.floor(minutes / 60)
  return `${hours}h ${minutes % 60}m`
}
