import Link from "next/link"
import { ArrowRight, Snowflake } from "lucide-react"

import { HOLIDAY_THEME_ENABLED } from "@/lib/holiday"

/**
 * Slim festive greeting shown on the homepage during the holiday season.
 * Kept out of the fixed header so it never shifts the page layout.
 */
export function FestiveBanner() {
  if (!HOLIDAY_THEME_ENABLED) return null

  return (
    <section
      aria-label="Festive season greeting"
      className="relative overflow-hidden border-b border-[#F7CE84]/15 bg-[#0C3B2E] text-white"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "radial-gradient(circle at 12% 10%, #F7CE84 0, transparent 38%), radial-gradient(circle at 88% 0%, #B3261E 0, transparent 34%)",
        }}
      />

      <div className="relative mx-auto flex max-w-7xl flex-col items-center gap-3 px-4 py-5 text-center sm:flex-row sm:justify-between sm:gap-6 sm:px-6 sm:text-left lg:px-8">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#F7CE84]/30 bg-[#F7CE84]/10">
            <Snowflake className="h-5 w-5 text-[#F7CE84]" />
          </span>
          <div>
            <p className="font-display text-lg leading-tight text-[#F7CE84] sm:text-xl">
              Merry Christmas from Kenya
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-white/65 sm:text-sm">
              Give the gift of a safari — private festive-season departures across Kenya &amp; Tanzania.
            </p>
          </div>
        </div>

        <Link
          prefetch={false}
          href="/deals"
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#F7CE84] px-5 py-2.5 text-sm font-semibold text-[#0B2A4A] transition-colors hover:bg-[#FFB627]"
        >
          Explore festive deals
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  )
}
