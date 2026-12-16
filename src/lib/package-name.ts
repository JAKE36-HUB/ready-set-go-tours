// Display-name overrides for packages whose production database row still uses
// an older title. Keeping the slug unchanged preserves existing URLs and links.
const PACKAGE_NAME_OVERRIDES: Record<string, string> = {
  "kenya-tanzania-combo": "12 Days Kenya/Tanzania Safari",
};

export function displayPackageName(slug: string, fallbackName: string): string {
  return PACKAGE_NAME_OVERRIDES[slug] ?? fallbackName;
}
