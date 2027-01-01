import { BEACH_DESTINATIONS, HONEYMOON_PACKAGES, TOUR_PACKAGES } from "@/lib/constants"
import { displayPackageName } from "@/lib/package-name"
import { displayPackageImage } from "@/lib/package-image"
import { isPackageHidden } from "@/lib/hidden-packages"
import { getSupabase } from "@/lib/supabase"
import type { AdLandingPage } from "@/lib/ad-landing-pages"

/**
 * A package card on an ad landing page. Deliberately carries no price: the
 * landing pages show no figures at all, and a card is shown whenever the
 * package exists (live row or bundled constant) with a name and image.
 */
export interface LandingPackageCard {
  slug: string
  name: string
  image: string
  duration: string
  highlights: string[]
  basePath: "/holiday-packages" | "/honeymoon-packages"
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
  duration: string | null
  highlights: unknown
  type: string | null
}

async function holidayCards(slugs: string[]): Promise<LandingPackageCard[]> {
  // Content comes from the same `tour_packages` rows the package detail pages
  // use; the bundled constants are only a fallback if the query fails.
  let rows: HolidayRow[] = []
  try {
    const { data } = await getSupabase()
      .from("tour_packages")
      .select("name, slug, image, duration, highlights, type")
      .in("slug", slugs)
    if (Array.isArray(data)) rows = data as HolidayRow[]
  } catch {
    rows = []
  }

  return slugs.flatMap((slug) => {
    if (isPackageHidden(slug)) return []
    const row = rows.find((r) => r.slug === slug)
    // Beach stays (diani-beach, zanzibar-island) live in BEACH_DESTINATIONS
    // rather than TOUR_PACKAGES; check both so their cards still resolve.
    const fallback =
      TOUR_PACKAGES.find((p) => p.slug === slug) ?? BEACH_DESTINATIONS.find((p) => p.slug === slug)
    const name = displayPackageName(slug, row?.name || fallback?.name || "")
    const image = displayPackageImage(slug, row?.image || fallback?.image || "")
    const duration = row?.duration || fallback?.duration || ""
    const highlights = cleanHighlights(
      Array.isArray(row?.highlights) && row.highlights.length > 0
        ? row.highlights
        : fallback?.highlights
    )
    if (!name || !image) return []
    return [
      {
        slug,
        name,
        image,
        duration,
        highlights,
        basePath: "/holiday-packages" as const,
      },
    ]
  })
}

interface HoneymoonRow {
  name: string
  slug: string
  image: string | null
  duration: string | null
  highlights: unknown
}

async function honeymoonCards(slugs: string[]): Promise<LandingPackageCard[]> {
  // Honeymoon cards never display a price or price basis; the row is read for
  // name, image, duration and highlights only, falling back to the constants.
  let rows: HoneymoonRow[] = []
  try {
    const { data } = await getSupabase()
      .from("honeymoon_packages")
      .select("name, slug, image, duration, highlights")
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
    const duration = row?.duration || fallback?.duration || ""
    const highlights = cleanHighlights(
      Array.isArray(row?.highlights) && row.highlights.length > 0
        ? row.highlights
        : fallback?.highlights
    )
    if (!name || !image) return []
    return [
      {
        slug,
        name,
        image,
        duration,
        highlights,
        basePath: "/honeymoon-packages" as const,
      },
    ]
  })
}

export async function resolveLandingPackages(page: AdLandingPage): Promise<LandingPackageCard[]> {
  if (page.kind === "beach") {
    // Beach holiday cards plus the two beachfront honeymoon stays.
    const [holiday, honeymoon] = await Promise.all([
      holidayCards(page.packageSlugs),
      honeymoonCards(page.honeymoonSlugs ?? []),
    ])
    return [...holiday, ...honeymoon]
  }
  if (page.kind === "holiday") return holidayCards(page.packageSlugs)
  return honeymoonCards(page.packageSlugs)
}
