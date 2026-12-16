// Packages that should not appear on the public site. Their database rows are
// kept intact (so the admin can still review or delete them later), but every
// public listing, search index, sitemap and detail route hides them.
const HIDDEN_PACKAGE_SLUGS = new Set<string>([
  // Duplicate Machame listings that closely repeat the original 6-day and
  // 7-day routes. The "kilimanjaro-machame-6-days" and
  // "kilimanjaro-machame-7-days" packages remain available.
  "6-days-mount-kilimanjaro-trek-machame-route",
  "7-days-mount-kilimanjaro-trek-machame-route",
]);

export function isPackageHidden(slug: string | null | undefined): boolean {
  return Boolean(slug && HIDDEN_PACKAGE_SLUGS.has(slug));
}
