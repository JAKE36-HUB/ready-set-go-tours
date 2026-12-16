export type PackageCountry = "Kenya" | "Tanzania" | "Kenya & Tanzania";

export interface PackageCountryInput {
  name: string;
  slug: string;
  description?: string | null;
  type?: string | null;
}

// Amboseli is in Kenya, and many Amboseli trips mention Mount Kilimanjaro
// simply as a backdrop ("elephants beneath Kilimanjaro"). Kilimanjaro should
// only count as a Tanzania destination when the trip actually climbs or
// targets it, not when it is scenery viewed from Kenya.
const KENYA_SIGNALS: RegExp[] = [
  /\bkenya\b/,
  /\b(?:maasai|masai) mara\b/,
  /\bmara\b/,
  /\bnakuru\b/,
  /\bnaivasha\b/,
  /\bamboseli\b/,
  /\btsavo\b/,
  /\bsamburu\b/,
  /\bnairobi\b/,
  /\bdiani\b/,
  /\blamu\b/,
  /\bhell'?s\s+gate\b/,
  /\bol pejeta\b/,
  /\bmount kenya\b/,
  /\bmt\.?\s+kenya\b/,
  /\blaikipia\b/,
  /\baberdare\b/,
  /\blake bogoria\b/,
  /\bmombasa\b/,
  /\bwatamu\b/,
];

const TANZANIA_SIGNALS: RegExp[] = [
  /\btanzania\b/,
  /\bserengeti\b/,
  /\bngorongoro\b/,
  /\btarangire\b/,
  /\barusha\b/,
  /\bmanyara\b/,
  /\bzanzibar\b/,
  /\bselous\b/,
  /\bnyerere\b/,
  /\bmount meru\b/,
  /\bruaha\b/,
  /\bmikumi\b/,
  /\bkatavi\b/,
  /\bmahale\b/,
  /\blake natron\b/,
  /\bpemba\b/,
];

const KILIMANJARO_TREK_SIGNALS =
  /\b(trek|trekking|climb|climbing|hike|hiking|machame|lemosho|marangu|rongai|umbwe|shira|summit|route)\b/;

export function inferPackageCountry({
  name,
  slug,
  description,
  type,
}: PackageCountryInput): PackageCountry {
  const text = `${slug} ${name} ${description ?? ""}`.toLowerCase();
  const titleText = `${slug} ${name}`.toLowerCase();

  const hasKenya = KENYA_SIGNALS.some((pattern) => pattern.test(text));
  const hasStrongTanzania = TANZANIA_SIGNALS.some((pattern) => pattern.test(text));

  const mentionsKilimanjaro = /\bkilimanjaro\b/.test(text);
  const kilimanjaroNamed = /\bkilimanjaro\b/.test(titleText);
  const isMountainTrip = (type ?? "").toLowerCase().trim() === "mountain";

  // A Kilimanjaro climb/trek has Kilimanjaro in its name/slug and is either a
  // mountain trip or uses trek/route wording. With no Kenya signals at all, a
  // Kilimanjaro mention is also enough to classify the trip as Tanzania.
  const kilimanjaroIsDestination =
    mentionsKilimanjaro &&
    (!hasKenya ||
      (kilimanjaroNamed &&
        (isMountainTrip || KILIMANJARO_TREK_SIGNALS.test(titleText))));

  const hasTanzania = hasStrongTanzania || kilimanjaroIsDestination;

  if (hasKenya && hasTanzania) return "Kenya & Tanzania";
  if (hasTanzania) return "Tanzania";
  if (hasKenya) return "Kenya";
  return "Kenya";
}
