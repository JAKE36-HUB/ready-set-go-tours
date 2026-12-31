"use client"

import { useState, useEffect } from "react"
import { X, Cookie } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { useCookieNoticeFlag } from "@/lib/use-floating-dock"
import { getStoredConsent, loadAnalyticsTags, storeConsent } from "@/lib/consent"

export function CookieConsent() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const consent = getStoredConsent()
    if (!consent) {
      const timer = setTimeout(() => setVisible(true), 500)
      return () => clearTimeout(timer)
    }
  }, [])

  useCookieNoticeFlag(visible)

  const accept = () => {
    storeConsent("accepted")
    // Load Google Ads / GA4 / Clarity now, without waiting for a reload.
    loadAnalyticsTags()
    setVisible(false)
  }

  const decline = () => {
    storeConsent("declined")
    setVisible(false)
  }

  return (
    <div
      role="region"
      aria-label="Cookie notice"
      aria-hidden={!visible}
      inert={!visible}
      className={`floating-cookie fixed bottom-0 left-0 right-0 z-[70] px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-6 transition-all duration-300 ease-out ${
        visible ? "translate-y-0 opacity-100" : "translate-y-full opacity-0 pointer-events-none"
      }`}
    >
      <div className="mx-auto max-w-5xl">
        {/* Compact on mobile (~110px tall) so the hero CTAs stay visible on a
            first visit; roomier two-row treatment on desktop. */}
        <div className="relative rounded-2xl bg-card p-3.5 pr-10 shadow-2xl ring-1 ring-border sm:p-5 sm:pr-12">
          <button
            onClick={decline}
            className="absolute top-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:top-3 sm:right-3"
            aria-label="Close and decline optional cookies"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-4">
            <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent sm:flex">
              <Cookie className="h-5 w-5" />
            </div>
            <p className="min-w-0 flex-1 text-[13px] leading-snug text-muted-foreground sm:text-sm">
              <span className="font-semibold text-foreground">Cookies: </span>
              we use analytics cookies to improve your experience. See our{" "}
              <Link
                href="/privacy-policy"
                className="font-medium text-accent underline underline-offset-2 hover:no-underline"
              >
                Privacy Policy
              </Link>
              .
            </p>
            <div className="flex shrink-0 items-center justify-end gap-2">
              <Button
                variant="outline"
                onClick={decline}
                className="h-8 px-3.5 text-xs sm:h-9 sm:px-4 sm:text-sm"
              >
                Decline
              </Button>
              <Button
                onClick={accept}
                className="h-8 border-0 bg-primary px-4 text-xs text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-lg sm:h-9 sm:px-5 sm:text-sm"
              >
                Accept All
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
