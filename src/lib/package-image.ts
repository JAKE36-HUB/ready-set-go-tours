// Image overrides for packages whose production database row still points at an
// older photo. The override applies across every public surface.
const PACKAGE_IMAGE_OVERRIDES: Record<string, string> = {
  "great-calving-season-safari-5-days": "/images/local/wildbeast-calving.jpg",
};

export function displayPackageImage(slug: string, fallbackImage: string): string {
  return PACKAGE_IMAGE_OVERRIDES[slug] ?? fallbackImage;
}
