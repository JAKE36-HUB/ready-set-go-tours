"use client"

import { useEffect } from "react"
import { getStoredConsent, loadAnalyticsTags } from "@/lib/consent"

/**
 * Loads Google Ads / GA4 for returning visitors who already accepted cookies.
 * Tags are injected only once the page has finished loading and the browser is
 * idle, so they never compete with the LCP image or the hero CTA on mobile.
 * First-time visitors get tags loaded from the cookie banner's Accept handler.
 */
export function ConsentAnalytics() {
  useEffect(() => {
    if (getStoredConsent() !== "accepted") return

    let cancelled = false
    const run = () => {
      if (!cancelled) loadAnalyticsTags()
    }
    const schedule = () => {
      const idle = (window as typeof window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number
      }).requestIdleCallback
      if (typeof idle === "function") idle(run, { timeout: 15000 })
      else window.setTimeout(run, 8000)
    }

    if (document.readyState === "complete") schedule()
    else window.addEventListener("load", schedule, { once: true })

    return () => {
      cancelled = true
      window.removeEventListener("load", schedule)
    }
  }, [])

  return null
}
