export const GTAG_ID = "AW-18369134468"

const CONVERSION_LABEL =
  process.env.NEXT_PUBLIC_GTAG_CONVERSION_LABEL || "AW-18369134468/UtA5CN6SoeEcEIT_irdE";

/**
 * Fire the Google Ads conversion event. `window.gtag` only exists once the
 * visitor has accepted analytics cookies (see src/lib/consent.ts), so this
 * silently does nothing for visitors who declined — no tracking without consent.
 */
export function trackLeadConversion() {
  try {
    if (typeof window === "undefined" || !CONVERSION_LABEL) return;
    const w = window as unknown as { gtag?: (...args: unknown[]) => void };
    if (typeof w.gtag === "function") {
      w.gtag("event", "conversion", { send_to: CONVERSION_LABEL });
    }
  } catch {}
}
