/**
 * Paid-search landing pages served at /safari-offers/<slug>.
 *
 * These are intentionally noindex (they must not compete with the organic
 * package and guide pages) and are not linked from the site navigation — they
 * exist purely as tightly message-matched destinations for Google Ads ad groups.
 *
 * Copy rules kept from the rest of the site: no ranked "best lodge" claims,
 * named camps are examples, and every cost figure is labelled indicative.
 * Prices are never hard-coded in this file — the page shows the live from-price
 * of its package cards, so the hero figure can never drift from the cards.
 */
export type AdLandingKind = "holiday" | "honeymoon" | "beach"

export interface AdLandingFaq {
  q: string
  a: string
}

export interface AdLandingPage {
  slug: string
  metaTitle: string
  metaDescription: string
  eyebrow: string
  h1: string
  h1Accent: string
  subhead: string
  heroImage: string
  heroImageAlt: string
  formTitle: string
  formSubtitle: string
  destinationLabel: string
  whatsappMessage: string
  bullets: string[]
  kind: AdLandingKind
  /** Id from TESTIMONIALS shown as social proof lower on the page. */
  testimonialId: number
  packageSlugs: string[]
  /**
   * Extra beach-honeymoon package slugs shown alongside `packageSlugs` when
   * `kind` is "beach" (prices on those cards are per couple, not per person).
   */
  honeymoonSlugs?: string[]
  packagesEyebrow: string
  packagesHeading: string
  packagesIntro: string
  faqs: AdLandingFaq[]
}

export const AD_LANDING_PAGES: AdLandingPage[] = [
  {
    slug: "masai-mara",
    metaTitle: "Masai Mara Safari Packages from Nairobi | Free Quote in 24 Hours",
    metaDescription:
      "Masai Mara safari packages: affordable 3-day group safaris and private 4-day luxury trips from Nairobi, Kenya. Tell us your dates for a free tailored quote.",
    eyebrow: "Kenya safari specialists · Nairobi-based",
    h1: "Masai Mara Safari Packages",
    h1Accent: "from Nairobi, Kenya",
    subhead:
      "Big Five game drives on the Mara plains, planned around your dates and budget. Join a small group or go private in a 4x4 Land Cruiser.",
    heroImage: "/images/local/unsplash_1670349202857-f4615ee3c977.jpg",
    heroImageAlt: "A herd of zebras on the East African plains",
    formTitle: "Get your free Masai Mara quote",
    formSubtitle:
      "Tell us your travel month and we'll send a personal itinerary and realistic price within 24 hours.",
    destinationLabel: "Masai Mara safari",
    whatsappMessage: "Hello Ready Set Go Safaris, I'd like a quote for a Masai Mara safari.",
    bullets: [
      "Private 4x4 Land Cruiser and guide on private safaris",
      "Affordable small-group departures as well as private trips",
      "3- and 4-day itineraries that fit a one-week holiday",
      "Free, no-obligation quote — reply within 24 hours",
    ],
    kind: "holiday",
    testimonialId: 7,
    packageSlugs: [
      "maasai-mara-3-days-group",
      "masai-mara-luxury-safari-4-days",
      "ultimate-kenya-safari",
    ],
    packagesEyebrow: "Ways to visit the Mara",
    packagesHeading: "Masai Mara safari packages",
    packagesIntro:
      "A short group departure, a private luxury Mara escape, or a longer Kenya circuit that ends in the Mara. Every itinerary can be tailored to your dates.",
    faqs: [
      {
        q: "When is the best time to visit the Masai Mara?",
        a: "July to October is peak season: dry weather, strong game viewing and the Great Migration in the Mara. January to March is quieter with green scenery and fewer vehicles. April to May is the long-rains low season, when rates are lowest and some camps close.",
      },
      {
        q: "How much does a Masai Mara safari cost?",
        a: "The from-prices shown on each package card on this page are indicative, per person, and depend on season, camp availability, park fees and the exact route. Your written quote confirms the final price before you pay anything.",
      },
      {
        q: "Are park fees and game drives included?",
        a: "Our listed safari packages include transport in a custom 4x4 Land Cruiser, a professional English-speaking driver-guide, accommodation, meals as stated in the itinerary, park entrance fees and game drives as outlined. International flights, drinks, tips, optional activities such as balloon flights, and personal expenses are not included.",
      },
      {
        q: "Where does the safari start, and can we add a beach?",
        a: "Most Mara safaris start and end in Nairobi. Tell us your arrival and departure flights and where you are staying, and we'll fit transfers and timings into the plan. We can also combine the Mara with Amboseli, Lake Nakuru or a beach stay in Diani or Zanzibar.",
      },
    ],
  },
  {
    slug: "kenya-tanzania",
    metaTitle: "Kenya & Tanzania Safari Packages | Masai Mara to Serengeti",
    metaDescription:
      "Combined Kenya and Tanzania safaris: a 12-day Masai Mara to Serengeti trip, a 6-day Tanzania northern circuit and a 7-day Kenya safari. Free tailored quote in 24 hours.",
    eyebrow: "Two-country safari specialists",
    h1: "Kenya & Tanzania Safari Packages",
    h1Accent: "Two countries. One seamless trip.",
    subhead:
      "Masai Mara, Serengeti, Ngorongoro and Tarangire in one privately guided 4x4 safari. We arrange the cross-border permits, camps and transfers for you.",
    heroImage: "/images/local/pin_1f12bebda0ecf1699fa537f21112db28.jpg",
    heroImageAlt: "Wildebeest crossing a river during the Great Migration",
    formTitle: "Get your free Kenya & Tanzania quote",
    formSubtitle:
      "Tell us your travel month and how long you have — we'll send a personal route and realistic price within 24 hours.",
    destinationLabel: "Kenya & Tanzania combo safari",
    whatsappMessage:
      "Hello Ready Set Go Safaris, I'd like a quote for a Kenya and Tanzania safari.",
    bullets: [
      "Masai Mara, Serengeti, Ngorongoro & Tarangire in one trip",
      "Cross-border permits, camps and transfers arranged for you",
      "Private 4x4 with a professional safari guide",
      "Tailor-made length — from 6 to 12+ days",
    ],
    kind: "holiday",
    testimonialId: 1,
    packageSlugs: ["kenya-tanzania-combo", "tanzania-northern-circuit", "ultimate-kenya-safari"],
    packagesEyebrow: "Choose your route",
    packagesHeading: "Kenya & Tanzania safari itineraries",
    packagesIntro:
      "Our most popular combo covers both countries in 12 days. Shorter single-country trips are a great option if you have less time.",
    faqs: [
      {
        q: "How long do I need for a Kenya and Tanzania safari?",
        a: "Our most popular combined itinerary is 12 days / 11 nights, covering the Masai Mara, Lake Nakuru, Lake Naivasha, Amboseli, Tarangire, Lake Manyara, the Serengeti and Ngorongoro Crater. If you have less time, the 6-day Tanzania northern circuit or the 7-day Kenya safari cover one country in depth.",
      },
      {
        q: "How much does a Kenya and Tanzania combo safari cost?",
        a: "The from-prices shown on each package card on this page are indicative and depend on season, park fees, lodges and camp availability. Final costs are confirmed in your written quote before any payment.",
      },
      {
        q: "Do I need visas for Kenya and Tanzania?",
        a: "Most visitors need an electronic travel authorisation for Kenya and an e-visa for Tanzania. Requirements depend on your nationality, and multiple-entry rules matter when crossing the border. We send a simple checklist once your itinerary is confirmed — always check the official government websites before you travel.",
      },
      {
        q: "What is the best time for a combined safari?",
        a: "June to October is the driest and most popular period, and July to October is best for the Great Migration river crossings in the Mara and northern Serengeti. January to March is quieter with excellent game viewing. We'll recommend the best window for the trip you choose.",
      },
    ],
  },
  {
    slug: "luxury",
    metaTitle: "Luxury Safari Kenya & Tanzania | Tailor-Made, Private Guide",
    metaDescription:
      "Tailor-made luxury safaris in Kenya and Tanzania: private 4x4 and guide, hand-picked camps and lodges, bush breakfasts and sundowners. Free tailored quote in 24 hours.",
    eyebrow: "Tailor-made luxury travel",
    h1: "Luxury Safari Kenya & Tanzania",
    h1Accent: "Private guide. Hand-picked camps.",
    subhead:
      "A private 4x4 and guide, hand-picked camps and lodges, and days shaped around your pace — from four days in the Masai Mara to a twelve-day two-country journey.",
    heroImage: "/images/local/pin_ed5e84d0bc072559589602eedc7fec09.jpg",
    heroImageAlt: "Lion on a rock at sunset with a hot air balloon over the savannah",
    formTitle: "Plan your luxury safari",
    formSubtitle:
      "Tell us your travel month and what matters most — we'll send a personal itinerary and quote within 24 hours.",
    destinationLabel: "Luxury safari",
    whatsappMessage: "Hello Ready Set Go Safaris, I'd like a quote for a luxury safari.",
    bullets: [
      "Hand-picked camps and lodges — examples, never rankings",
      "Private 4x4 and professional guide throughout",
      "Sundowners, bush breakfasts and photography drives",
      "30% deposit, balance in instalments via Lipa Mdogo Mdogo",
    ],
    kind: "holiday",
    testimonialId: 5,
    packageSlugs: [
      "masai-mara-luxury-safari-4-days",
      "ultimate-kenya-safari",
      "kenya-tanzania-combo",
    ],
    packagesEyebrow: "Luxury itineraries",
    packagesHeading: "Luxury safari packages",
    packagesIntro:
      "Three starting points, each fully tailor-made. Named camps and lodges in the itineraries are examples and are confirmed, with rates, in your written quote.",
    faqs: [
      {
        q: "What makes a safari luxury here?",
        a: "For us it means a private vehicle and guide, smaller camps and lodges chosen for setting and service, and an itinerary paced around you — without claiming any property is the best. Named camps and lodges in our itineraries are examples; we confirm the exact property, room type and rates in your written quote before any payment.",
      },
      {
        q: "How much does a luxury safari cost?",
        a: "The from-prices shown on each package card on this page are indicative, per person. Peak season, specific camps and internal flights change the final figure, which is always confirmed in writing before you pay anything.",
      },
      {
        q: "Can I pay in instalments?",
        a: "Yes. A 30% deposit confirms your booking and the balance can be spread over 3 to 12 interest-free monthly instalments through our Lipa Mdogo Mdogo payment plan. We only ask for payment once you have a written itinerary and quote you're happy with.",
      },
      {
        q: "Do you arrange flights and transfers?",
        a: "We arrange domestic flights inside Kenya and Tanzania and all airport and lodge transfers as part of your itinerary. International flights are not included, but we'll tell you which flights work best with the plan and pick-up times.",
      },
    ],
  },
  {
    slug: "honeymoon",
    metaTitle: "Kenya & Tanzania Safari Honeymoons | Safari & Beach Packages",
    metaDescription:
      "Private honeymoon safaris and beach escapes in Kenya and Tanzania: Masai Mara, Serengeti and Zanzibar or Diani. Tailor-made, with a free quote in 24 hours.",
    eyebrow: "Honeymoons & romantic escapes",
    h1: "Kenya & Tanzania Safari Honeymoons",
    h1Accent: "Safari, sand and just the two of you.",
    subhead:
      "Private game drives, candlelit dinners under the stars and beachfront villas. Every honeymoon is built around the two of you and confirmed in writing first.",
    heroImage: "/images/local/pin_fbfecc1741f23134a323bbc5bf57c414.jpg",
    heroImageAlt: "Palm trees and white sand on Diani Beach, Kenya",
    formTitle: "Plan your honeymoon",
    formSubtitle:
      "Tell us your travel month and what you'd love to do — we'll send a personal plan and quote within 24 hours.",
    destinationLabel: "Honeymoon safari",
    whatsappMessage:
      "Hello Ready Set Go Safaris, I'd like a quote for a honeymoon safari and beach trip.",
    bullets: [
      "Private villas, luxury tented camps and beach resorts",
      "Romantic extras: sundowners, candlelit dinners, couples' spa",
      "Safari-and-beach combinations in Zanzibar or Diani",
      "One dedicated planner from first message to homecoming",
    ],
    kind: "honeymoon",
    testimonialId: 2,
    packageSlugs: [
      "romantic-safari-beach",
      "tanzania-safari-zanzibar",
      "zanzibar-honeymoon",
      "diani-beach-honeymoon",
    ],
    packagesEyebrow: "Honeymoon ideas",
    packagesHeading: "Safari & beach honeymoon packages",
    packagesIntro:
      "Beach-first escapes, classic safari-and-beach combinations, or a two-country journey from the Serengeti to Zanzibar. Each package card shows whether the price is per couple or per person sharing.",
    faqs: [
      {
        q: "Can we combine a safari with a beach honeymoon?",
        a: "Yes — that's our most popular honeymoon shape. Options include the Masai Mara followed by Zanzibar or Diani Beach, or the Serengeti and Ngorongoro Crater followed by Zanzibar. We arrange the internal flights, transfers, camps and beach stay as one itinerary.",
      },
      {
        q: "How much does a safari honeymoon cost?",
        a: "The from-prices on each package card on this page are indicative. Each card shows whether the price is per couple or per person sharing, and your written quote confirms the final cost for your dates, room type and chosen properties.",
      },
      {
        q: "When is the best time for a honeymoon in Kenya and Tanzania?",
        a: "June to October and January to February combine dry safari weather with sunny beach days. July to October is best for the Great Migration and busiest, while March to May brings lower rates and greener scenery with some rain.",
      },
      {
        q: "Can you arrange honeymoon extras and dietary needs?",
        a: "Tell us what matters — a private dinner on the beach, champagne on arrival, spa treatments, vegetarian or Jain meals, or anything else. We confirm exactly what each property can provide in your written quote.",
      },
    ],
  },
  {
    slug: "beach-holidays",
    metaTitle: "Beach Holidays Kenya & Zanzibar | Diani & Zanzibar Stays | Free Quote",
    metaDescription:
      "Beach holidays in Kenya and Zanzibar: Diani Beach, Zanzibar Island and beachfront honeymoon stays. Resorts, transfers and activities arranged, with a free tailored quote in 24 hours.",
    eyebrow: "Beach holidays · Kenya & Zanzibar",
    h1: "Kenya & Zanzibar Beach Holidays",
    h1Accent: "White sand. No rush.",
    subhead:
      "Diani, Zanzibar and Kenya's coast — beachfront resorts, snorkelling and dhow sunsets, planned around your dates and budget.",
    heroImage: "/images/local/pin_d6386bfb23f6e51f7d020e0e4546def5.jpg",
    heroImageAlt: "White sand and turquoise water along Diani Beach on Kenya's coast",
    formTitle: "Get your free beach quote",
    formSubtitle:
      "Tell us your travel month and which coast you fancy — we'll send a personal plan and realistic price within 24 hours.",
    destinationLabel: "Beach holiday",
    whatsappMessage:
      "Hello Ready Set Go Safaris, I'd like a quote for a beach holiday in Kenya or Zanzibar.",
    bullets: [
      "Diani, Zanzibar and the Kenyan coast — resorts for every budget",
      "Beachfront stays, airport transfers and activities arranged",
      "Snorkelling, dhow cruises, dolphins and water sports",
      "Add a Masai Mara or Amboseli safari to your beach stay",
    ],
    kind: "beach",
    testimonialId: 9,
    packageSlugs: ["diani-beach", "zanzibar-island"],
    honeymoonSlugs: ["zanzibar-honeymoon", "diani-beach-honeymoon"],
    packagesEyebrow: "Choose your coast",
    packagesHeading: "Beach holiday packages",
    packagesIntro:
      "Kenya's South Coast, Zanzibar Island and two beachfront honeymoon stays. Beach-holiday cards are priced per person and honeymoon cards per couple — every trip is tailored to your dates.",
    faqs: [
      {
        q: "When is the best time for a beach holiday in Kenya or Zanzibar?",
        a: "December to March and July to October are the driest, sunniest months on the Kenyan coast and in Zanzibar. April to June is the long-rains low season, when rates are lower and some resorts close for maintenance. November is a short, wetter shoulder month.",
      },
      {
        q: "How much does a beach holiday cost?",
        a: "The from-prices shown on each package card on this page are indicative: beach-holiday cards are per person and honeymoon cards are per couple. Your final price depends on the resort and room type, season, transfers and activities, and is confirmed in your written quote before you pay anything.",
      },
      {
        q: "Can we combine a beach holiday with a safari?",
        a: "Yes. A Masai Mara or Amboseli safari followed by Diani Beach, Watamu or Zanzibar is one of our most popular trips. We arrange internal flights or road transfers, hotels, park fees and game drives as one itinerary.",
      },
      {
        q: "What is included in a beach package?",
        a: "Listed beach packages typically include accommodation, meals as stated in the itinerary, airport or hotel transfers and the activities shown. International flights, visa fees, drinks, tips and optional excursions are not included unless your written quote says otherwise.",
      },
      {
        q: "Can you arrange family rooms, dietary meals or extras?",
        a: "Tell us what matters — connecting or family rooms, vegetarian or Jain meals, a private dhow sunset, spa treatments or a birthday dinner on the beach — and we'll confirm exactly what the resort can provide in your written quote.",
      },
    ],
  },
]

export function getAdLandingPage(slug: string): AdLandingPage | undefined {
  return AD_LANDING_PAGES.find((page) => page.slug === slug)
}

export function formatLandingPrice(price: number): string {
  return `$${Math.round(price).toLocaleString("en-US")}`
}

/** "/ person" -> "per person", "/ couple" -> "per couple". */
export function priceBasisWords(suffix: string): string {
  const clean = suffix.replace(/^\s*\/\s*/, "").trim()
  return clean ? `per ${clean}` : "per person"
}
