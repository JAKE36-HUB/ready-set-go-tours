/**
 * Deal slugs that duplicate an existing holiday package page.
 *
 * Search Console showed these four URLs splitting impressions with their
 * richer `/holiday-packages/...` counterparts (for example
 * `/deals/kenya-tanzania-combo` and `/holiday-packages/kenya-tanzania-combo`).
 * The holiday package page is the canonical destination: it has the full
 * itinerary, inclusions and structured data. Deal cards, site search, the chat
 * assistant, the sitemap and middleware all resolve these slugs to the package
 * page so link equity and rankings consolidate on one URL.
 *
 * Deal-only slugs (`great-wildebeest-migration`, `7-days-kenyas-magnificent-safari`,
 * `3-days-amboseli-safari`, `7-days-fly-in-amboseli`) keep their `/deals/...` URL.
 */
export const DUPLICATE_DEAL_TO_PACKAGE: Record<string, string> = {
  "kenya-tanzania-combo": "kenya-tanzania-combo",
  "ultimate-kenya-safari": "ultimate-kenya-safari",
  "tanzania-northern-circuit": "tanzania-northern-circuit",
  "amboseli-tsavo-gateway": "amboseli-tsavo-gateway",
};

export function duplicateDealPackageSlug(slug: string): string | null {
  return Object.prototype.hasOwnProperty.call(DUPLICATE_DEAL_TO_PACKAGE, slug)
    ? DUPLICATE_DEAL_TO_PACKAGE[slug]
    : null;
}

export function isDuplicateDeal(slug: string): boolean {
  return duplicateDealPackageSlug(slug) !== null;
}

/** Canonical link target for a deal card / search result / chat suggestion. */
export function dealHref(slug: string): string {
  const packageSlug = duplicateDealPackageSlug(slug);
  return packageSlug ? `/holiday-packages/${packageSlug}` : `/deals/${slug}`;
}
