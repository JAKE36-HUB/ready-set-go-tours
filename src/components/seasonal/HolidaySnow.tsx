import type { CSSProperties } from "react"

import { HOLIDAY_THEME_ENABLED } from "@/lib/holiday"

/**
 * Lightweight, CSS-only snowfall. Purely decorative: the layer ignores pointer
 * events, is hidden from assistive tech, and is removed entirely for visitors
 * who prefer reduced motion.
 */
const FLAKES = Array.from({ length: 32 }, (_, index) => {
  // Deterministic pseudo-random values keep the server and client markup
  // identical while still giving the flakes a natural, uneven pattern.
  const random = (seed: number) => {
    const value = Math.sin(seed * 9301 + 49297) * 233280
    return value - Math.floor(value)
  }

  return {
    left: `${(random(index + 2) * 100).toFixed(2)}%`,
    size: 2 + random(index + 1) * 4,
    delay: `-${(random(index + 3) * 20).toFixed(1)}s`,
    duration: `${(9 + random(index + 4) * 14).toFixed(1)}s`,
    drift: `${(random(index + 5) * 90 - 45).toFixed(0)}px`,
    opacity: 0.25 + random(index + 6) * 0.55,
  }
})

export function HolidaySnow() {
  if (!HOLIDAY_THEME_ENABLED) return null

  return (
    <div
      aria-hidden="true"
      className="holiday-snow pointer-events-none fixed inset-0 z-40 select-none overflow-hidden"
    >
      {FLAKES.map((flake, index) => (
        <span
          key={index}
          className="holiday-snowflake"
          style={
            {
              left: flake.left,
              width: flake.size,
              height: flake.size,
              opacity: flake.opacity,
              animationDelay: flake.delay,
              animationDuration: flake.duration,
              "--holiday-drift": flake.drift,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
