import {
  BEACH_DESTINATIONS,
  HONEYMOON_PACKAGES,
  TOUR_PACKAGES,
  honeymoonPriceSuffix,
  type HoneymoonPriceBasis,
} from "@/lib/constants"
import { displayPackageName } from "@/lib/package-name"
import { displayPackageImage } from "@/lib/package-image"
import { isPackageHidden } from "@/lib/hidden-packages"
import { getSupabase } from "@/lib/supabase"
import type { AdLandingPage } from "@/lib/ad-landing-pages"

export interface LandingPackageCard {
  slug: string
  name: string
  image: string
  price: number
  duration: string
  highlights: string[]
  /** "/ person", "/ couple" or "/ person sharing" */
  priceSuffix: string
  basePath: "/holiday-packages" | "/honeymoon-packages"
}

/**
 * The live `tour_packages` / `honeymoon_packages` rows carry `price = 0` for
 * every package (prices are quoted on request). Treat 0, null, blanks and
 * non-numeric strings as "no live price" so the bundled constant is used
 * instead of discarding the card.
 */
function positivePrice(value: unknown): number | null {
  if (value === null || value === undefined) return null
  if (typeof value === "string" && value.trim() === "") return null
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? n : null
}

function cleanHighlights(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value
    .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    .map((item) => item.trim())
    .slice(0, 3)
}

interface HolidayRow {
  name: string
  slug: string
  image: string | null
  price: number | string | null
  duration: string | null
  highlights: unknown
  type: string | null
}

async function holidayCards(slugs: string[]): Promise<LandingPackageCard[]> {
  // Live prices come from the same `tour_packages` rows the package detail
  // pages use; the bundled constants are only a fallback if the query fails.
  let rows: HolidayRow[] = []
  try {
    const { data } = await getSupabase()
      .from("tour_packages")
      .select("name, slug, image, price, duration, highlights, type")
      .in("slug", slugs)
    if (Array.isArray(data)) rows = data as HolidayRow[]
  } catch {
    rows = []
  }

  return slugs.flatMap((slug) => {
    if (isPackageHidden(slug)) return []
    const row = rows.find((r) => r.slug === slug)
    // Beach stays (diani-beach, zanzibar-island) live in BEACH_DESTINATIONS
    // rather than TOUR_PACKAGES; check both so their cards keep a fallback price.
    const fallback =
      TOUR_PACKAGES.find((p) => p.slug === slug) ?? BEACH_DESTINATIONS.find((p) => p.slug === slug)
    const name = displayPackageName(slug, row?.name || fallback?.name || "")
    const image = displayPackageImage(slug, row?.image || fallback?.image || "")
    const price = positivePrice(row?.price) ?? positivePrice(fallback?.price) ?? 0
    const duration = row?.duration || fallback?.duration || ""
    const highlights = cleanHighlights(
      Array.isArray(row?.highlights) && row.highlights.length > 0
        ? row.highlights
        : fallback?.highlights
    )
    if (!name || !image || !Number.isFinite(price) || price <= 0) return []
    return [
      {
        slug,
        name,
        image,
        price,
        duration,
        highlights,
        priceSuffix: "/ person",
        basePath: "/holiday-packages" as const,
      },
    ]
  })
}

interface HoneymoonRow {
  name: string
  slug: string
  image: string | null
  price: number | string | null
  price_basis: unknown
  duration: string | null
  highlights: unknown
}

async function honeymoonCards(slugs: string[]): Promise<LandingPackageCard[]> {
  // The live price basis (per couple vs per person sharing) only lives in the
  // database; fall back to the bundled constants if the query is unavailable.
  let rows: HoneymoonRow[] = []
  try {
    const { data } = await getSupabase()
      .from("honeymoon_packages")
      .select("name, slug, image, price, price_basis, duration, highlights")
      .in("slug", slugs)
    if (Array.isArray(data)) rows = data as HoneymoonRow[]
  } catch {
    rows = []
  }

  return slugs.flatMap((slug) => {
    const row = rows.find((r) => r.slug === slug)
    const fallback = HONEYMOON_PACKAGES.find((p) => p.slug === slug) as
      | (typeof HONEYMOON_PACKAGES)[number] & { highlights?: unknown }
      | undefined
    const name = row?.name || fallback?.name || ""
    const image = row?.image || fallback?.image || ""
    const rowPrice = positivePrice(row?.price)
    const price = rowPrice ?? positivePrice(fallback?.price) ?? 0
    const duration = row?.duration || fallback?.duration || ""
    // Keep the per-couple / per-person basis tied to whichever price we use.
    const rawBasis = rowPrice !== null ? (row?.price_basis ?? fallback?.priceBasis) : fallback?.priceBasis
    const basis: HoneymoonPriceBasis = rawBasis === "person" ? "person" : "couple"
    const highlights = cleanHighlights(
      Array.isArray(row?.highlights) && row.highlights.length > 0
        ? row.highlights
        : fallback?.highlights
    )
    if (!name || !image || !Number.isFinite(price) || price <= 0) return []
    return [
      {
        slug,
        name,
        image,
        price,
        duration,
        highlights,
        priceSuffix: honeymoonPriceSuffix(basis),
        basePath: "/honeymoon-packages" as const,
      },
    ]
  })
}

export async function resolveLandingPackages(page: AdLandingPage): Promise<LandingPackageCard[]> {
  if (page.kind === "beach") {
    // Beach holiday cards are per person while the honeymoon beach stays are
    // per couple, so both sets are fetched and each card keeps its own basis.
    const [holiday, honeymoon] = await Promise.all([
      holidayCards(page.packageSlugs),
      honeymoonCards(page.honeymoonSlugs ?? []),
    ])
    return [...holiday, ...honeymoon]
  }
  if (page.kind === "holiday") return holidayCards(page.packageSlugs)
  return honeymoonCards(page.packageSlugs)
}

/**
 * Cheapest card on the page, used for the "From $X" hero line.
 *
 * When a page mixes per-person holiday cards with per-couple honeymoon cards
 * (the beach page), the headline figure comes from the per-person cards only —
 * comparing a per-couple price with a per-person price would mislead. Pages
 * with no "/ person" cards (pure honeymoon pages) use all of their cards.
 */
export function cheapestLandingCard(cards: LandingPackageCard[]): LandingPackageCard | null {
  if (cards.length === 0) return null
  const perPerson = cards.filter((card) => card.priceSuffix === "/ person")
  const pool = perPerson.length > 0 ? perPerson : cards
  return pool.reduce((min, card) => (card.price < min.price ? card : min), pool[0])
}
