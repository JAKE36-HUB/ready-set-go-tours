import { GTAG_ID } from "@/lib/analytics"

/**
 * Cookie consent + third-party analytics loading.
 *
 * Google Ads / GA4 and Microsoft Clarity are only loaded after the visitor
 * clicks "Accept All". Before this change the gtag loader ran on every page
 * view regardless of the banner choice, which is a GDPR / Google Ads policy
 * exposure for EU traffic. `decline` (and closing the banner) means no
 * third-party tag is ever injected.
 */
export const COOKIE_CONSENT_KEY = "readysetgo-cookie-consent"

export type ConsentValue = "accepted" | "declined"

export function getStoredConsent(): ConsentValue | null {
  if (typeof window === "undefined") return null
  try {
    const value = window.localStorage.getItem(COOKIE_CONSENT_KEY)
    return value === "accepted" || value === "declined" ? value : null
  } catch {
    return null
  }
}

export function storeConsent(value: ConsentValue): void {
  try {
    window.localStorage.setItem(COOKIE_CONSENT_KEY, value)
  } catch {
    // Private browsing / storage disabled — the banner still closes.
  }
}

type AnalyticsWindow = Window & {
  dataLayer?: unknown[]
  gtag?: (...args: unknown[]) => void
  __rsgTagsLoaded?: boolean
}

/**
 * Inject the Google Ads / GA4 loader and (when configured) Microsoft Clarity.
 * Idempotent, and safe to call from a click handler the moment consent is given.
 */
export function loadAnalyticsTags(): void {
  if (typeof window === "undefined") return
  const w = window as AnalyticsWindow
  if (w.__rsgTagsLoaded) return
  w.__rsgTagsLoaded = true

  // Queue stub first so events fired during/after the loader arrive in order.
  w.dataLayer = w.dataLayer || []
  if (typeof w.gtag !== "function") {
    w.gtag = function gtag() {
      // gtag.js expects the Arguments object in the dataLayer queue.
      // eslint-disable-next-line prefer-rest-params
      ;(w.dataLayer as unknown[]).push(arguments)
    }
  }
  w.gtag("js", new Date())
  w.gtag("config", GTAG_ID)
  const ga4 = process.env.NEXT_PUBLIC_GA4_ID
  if (ga4) w.gtag("config", ga4)

  if (!document.getElementById("gtag-loader")) {
    const script = document.createElement("script")
    script.id = "gtag-loader"
    script.async = true
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GTAG_ID}`
    document.head.appendChild(script)
  }

  const clarityId = process.env.NEXT_PUBLIC_CLARITY_ID
  if (clarityId && !document.getElementById("microsoft-clarity")) {
    const clarity = document.createElement("script")
    clarity.id = "microsoft-clarity"
    clarity.async = true
    clarity.src = `https://www.clarity.ms/tag/${clarityId}`
    document.head.appendChild(clarity)
  }
}
