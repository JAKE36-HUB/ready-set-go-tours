// Image overrides for packages whose production database row still points at an
// older photo. The override applies across every public surface.
const PACKAGE_IMAGE_OVERRIDES: Record<string, string> = {
  "great-calving-season-safari-5-days": "/images/local/wildbeast-calving.jpg",
  // The previous photo carried a third-party "Luxury Safari Company" watermark
  // (not ours, and a licensing/ads-risk on a paid landing page). Replaced with
  // our local East African plains photo.
  "kenya-tanzania-combo": "/images/local/unsplash_1670349202857-f4615ee3c977.jpg",
};

export function displayPackageImage(slug: string, fallbackImage: string): string {
  return PACKAGE_IMAGE_OVERRIDES[slug] ?? fallbackImage;
}
