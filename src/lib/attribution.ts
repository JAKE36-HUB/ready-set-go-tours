/**
 * Lightweight first-touch attribution for paid campaigns.
 *
 * Google Ads auto-tagging appends `gclid` (no utm_* params), so a click id is
 * mapped to source=google / medium=cpc so ad leads are distinguishable from
 * organic ones in the admin Leads table. UTMs are kept for the session so a
 * visitor who lands on a landing page and later submits the planner still
 * carries their campaign.
 */
const ATTRIBUTION_KEY = "rsgt_attribution"

export interface Attribution {
  utm_source: string
  utm_medium: string
  utm_campaign: string
}

const EMPTY: Attribution = { utm_source: "", utm_medium: "", utm_campaign: "" }

const clean = (value: string | null | undefined, max: number) =>
  (value || "").trim().slice(0, max)

export function captureAttribution(): Attribution {
  if (typeof window === "undefined") return EMPTY
  try {
    const params = new URLSearchParams(window.location.search)
    const clickId = params.get("gclid") || params.get("gbraid") || params.get("wbraid")
    const next: Attribution = {
      utm_source: clean(params.get("utm_source") || (clickId ? "google" : ""), 80),
      utm_medium: clean(params.get("utm_medium") || (clickId ? "cpc" : ""), 80),
      utm_campaign: clean(params.get("utm_campaign"), 120),
    }
    if (next.utm_source || next.utm_medium || next.utm_campaign) {
      window.sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(next))
      return next
    }
  } catch {
    // Malformed URL or storage unavailable — fall through to stored value.
  }
  return getAttribution()
}

export function getAttribution(): Attribution {
  if (typeof window === "undefined") return EMPTY
  try {
    const raw = window.sessionStorage.getItem(ATTRIBUTION_KEY)
    if (!raw) return EMPTY
    const parsed = JSON.parse(raw) as Partial<Attribution>
    return {
      utm_source: clean(parsed.utm_source, 80),
      utm_medium: clean(parsed.utm_medium, 80),
      utm_campaign: clean(parsed.utm_campaign, 120),
    }
  } catch {
    return EMPTY
  }
}
