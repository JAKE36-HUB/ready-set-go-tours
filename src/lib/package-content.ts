import type { ArticleBlock, ArticleFaq } from "@/lib/articles/types";

/**
 * Code-driven content and metadata overrides for package detail pages.
 *
 * Production package rows live in Supabase and are edited through the admin
 * panel, but several high-impression pages need richer, keyword-aligned copy,
 * internal links and FAQ schema that cannot wait on a database migration.
 * Overrides are keyed by slug and rendered by the package templates on top of
 * the database content, so they work regardless of what the row contains.
 */
export interface PackageContentOverride {
  /** Optional SEO title override (replaces tourMetaTitle). */
  metaTitle?: string;
  /** Optional SEO meta description override (replaces buildMetaDescription). */
  metaDescription?: string;
  /** Extra overview paragraphs appended to the "About this trip" section. */
  overview?: string[];
  /** Extra structured blocks rendered below the day-by-day itinerary. */
  blocks?: ArticleBlock[];
  /** FAQs rendered as cards and emitted as FAQPage structured data. */
  faqs?: ArticleFaq[];
}

export const PACKAGE_CONTENT: Record<string, PackageContentOverride> = {
  "zanzibar-island": {
    metaTitle: "Zanzibar Safari Packages & Island Holiday: 6 Days",
    metaDescription:
      "Zanzibar safari packages and beach holidays: 6 days on the Spice Island with Stone Town, Nungwi and Kendwa beaches, plus Tanzania safari add-ons.",
    overview: [
      "This 6-day Zanzibar holiday can be booked on its own or used as the beach half of a longer Zanzibar safari package. You stay at Zuri Zanzibar or a similar beach resort, with guided time in historic Stone Town, a spice plantation visit, a Mnemba Atoll snorkelling trip and a sunset dhow cruise balanced against unhurried days on the sand.",
      "Because Zanzibar is only a short flight from Arusha and the Serengeti, it pairs naturally with a Tanzania northern-circuit safari. Tell us how many safari days you want before the beach and we will build a single itinerary with flights, transfers and park fees included.",
    ],
    blocks: [
      {
        type: "h2",
        text: "Zanzibar Safari Packages: How to Combine Safari and Zanzibar",
      },
      {
        type: "p",
        text: "A **Zanzibar safari package** normally combines two very different experiences: four to seven days on Tanzania's northern safari circuit — Tarangire, the Serengeti and the Ngorongoro Crater — followed by four to six nights on the Spice Island. Scheduled flights connect Arusha or Serengeti airstrips to Zanzibar in roughly one to two hours, so you can move from a morning game drive to an evening on the beach in a single day.",
      },
      {
        type: "ul",
        items: [
          "**Classic safari and beach:** 5–6 days Tanzania safari plus 4–5 nights in Zanzibar, usually 10–12 days in total.",
          "**Honeymoon style:** 7 nights on safari in luxury camps, then 6 nights in a private Zanzibar villa or resort with dhow cruises and private dinners.",
          "**Beach-first or beach-only:** this 6-day Zanzibar holiday covers Stone Town, culture and north-coast beaches if you prefer not to safari at all.",
          "**Kenya and Tanzania plus Zanzibar:** add Zanzibar to the end of a Kenya/Tanzania combo for a three-part East Africa trip.",
        ],
      },
      {
        type: "h2",
        text: "Tanzania Safari and Zanzibar Packages: Suggested Combinations",
      },
      {
        type: "ul",
        items: [
          "[6-Day Tanzania Northern Circuit Safari](/holiday-packages/tanzania-northern-circuit) plus 4–5 nights in Zanzibar — the most popular way to see Tarangire, Serengeti and Ngorongoro before relaxing on the coast.",
          "[14-Day Tanzania Safari & Zanzibar Honeymoon](/honeymoon-packages/tanzania-safari-zanzibar) — a private luxury honeymoon with a balloon safari, Ngorongoro Crater descent and a Zanzibar beach villa.",
          "[7-Day Zanzibar Honeymoon Paradise](/honeymoon-packages/zanzibar-honeymoon) — a beach-only honeymoon in a private villa with a pool, Stone Town tour and dhow cruise.",
          "[12-Day Kenya/Tanzania Safari](/holiday-packages/kenya-tanzania-combo) plus a Zanzibar extension — Masai Mara, Serengeti and Ngorongoro with beach days added at the end.",
        ],
      },
      {
        type: "p",
        text: "Every combination is tailored to your dates. We arrange the domestic flights between the safari and Zanzibar, airport transfers, park fees and lodge bookings as one package, and we confirm current Tanzanian visa and entry requirements before you travel. For beach-by-beach advice, read our [Zanzibar travel guide](/travel-guide/zanzibar-travel-guide).",
      },
      {
        type: "h2",
        text: "Zanzibar Honeymoon Packages",
      },
      {
        type: "p",
        text: "Zanzibar is one of the Indian Ocean's most popular honeymoon destinations, and it works especially well as the finale to a safari. Imagine ending a week of early game drives with a private villa, a pool overlooking the ocean, a candlelit dinner on the beach and a sunset dhow cruise. Our [Zanzibar honeymoon packages](/honeymoon-packages/zanzibar-honeymoon) and [Tanzania safari and Zanzibar honeymoons](/honeymoon-packages/tanzania-safari-zanzibar) are built around couples, and we can add private dining, spa treatments and room upgrades to this holiday as well. Browse all [honeymoon packages](/honeymoon-packages) for more ideas.",
      },
      {
        type: "h2",
        text: "Best Time to Visit Zanzibar",
      },
      {
        type: "p",
        text: "Zanzibar is warm year-round. The driest and sunniest months are **June to October** and **January to February**, which are also the best months for swimming, snorkelling and diving. The long rains arrive around **March to May**, bringing lower rates and short heavy downpours, while **November and December** are the shorter-rains window with brief showers and high humidity. If you are combining Zanzibar with a safari, July to October links the Great Migration in the Serengeti and northern Tanzania with excellent beach weather.",
      },
      {
        type: "h2",
        text: "Where to Stay in Zanzibar",
      },
      {
        type: "ul",
        items: [
          "**Nungwi and Kendwa (north coast):** the best all-tide swimming, spectacular sunsets and the widest choice of restaurants and resorts — Zuri Zanzibar sits on Kendwa's west-facing beach.",
          "**Paje and Jambiani (east coast):** windier and tidal, with long white-sand flats and some of Africa's best kite-surfing.",
          "**Matemwe and Mnemba Atoll (north-east):** quieter resorts close to the best snorkelling and diving reefs.",
          "**Stone Town:** the historic quarter, ideal for one or two nights of culture, food and markets before or after the beach.",
        ],
      },
      { type: "h2", text: "Frequently Asked Questions" },
      { type: "faq" },
    ],
    faqs: [
      {
        q: "What is included in a Zanzibar safari package?",
        a: "A typical Zanzibar safari package includes your mainland safari with a private 4x4 and guide, park fees, accommodation, meals as specified, the domestic flight to Zanzibar and airport transfers. Beach accommodation, Stone Town tours and activities such as snorkelling and dhow cruises are added according to your budget. International flights, visas, travel insurance and personal spending are usually extra.",
      },
      {
        q: "Can I combine a Tanzania safari with Zanzibar?",
        a: "Yes, and it is one of the most popular East African itineraries. Combine four to seven days on the northern circuit (Tarangire, Serengeti and Ngorongoro) with four to six nights in Zanzibar. Flights from Arusha or Serengeti airstrips to Zanzibar take about one to two hours, so the connection is quick.",
      },
      {
        q: "How many days do you need in Zanzibar?",
        a: "Four to five nights is enough time for Stone Town, a spice tour, snorkelling or diving, a dhow cruise and several relaxed beach days. A week or more suits honeymooners and travellers who want a slower pace. This 6-day holiday gives you five nights on the island.",
      },
      {
        q: "Is Zanzibar good for a honeymoon?",
        a: "Yes. Zanzibar combines white-sand beaches, private villas and resorts, romantic dhow cruises and candlelit dinners with the culture of Stone Town. It pairs especially well with a Tanzania safari honeymoon, giving you a week of wildlife followed by a week on the coast.",
      },
      {
        q: "What is the best time to visit Zanzibar?",
        a: "The best months are June to October and January to February, when conditions are driest and sunniest for the beach and snorkelling. March to May is the long-rains period with lower rates, and November to December brings short showers and high humidity.",
      },
      {
        q: "Which part of Zanzibar is best for swimming?",
        a: "Nungwi and Kendwa on the north coast are best for swimming at most tides, with deep water and famous sunsets. The east coast around Paje and Jambiani has a large tidal range, so it suits kite-surfing, long beach walks and boat trips more than all-day swimming.",
      },
      {
        q: "Is Zanzibar safe for tourists?",
        a: "Zanzibar is generally safe for visitors who take normal precautions: use reputable taxis and guides, avoid isolated beaches at night, keep valuables secure and respect local customs. Dress modestly away from beach resorts, especially in Stone Town, and be mindful of Ramadan if you travel during the fasting month.",
      },
    ],
  },

  "tanzania-northern-circuit": {
    metaDescription:
      "6-day Tanzania northern circuit safari: Tarangire, Lake Manyara, Serengeti and Ngorongoro Crater with a private 4x4 guide. Add Zanzibar nights on request.",
    overview: [
      "This 6-day Tanzania northern circuit safari links four of the country's best-known parks in one loop from Arusha: Tarangire's baobabs and elephant herds, Lake Manyara's birdlife and tree-climbing lions, the Serengeti plains and a full descent into the Ngorongoro Crater. You travel with a private driver-guide in a custom 4x4 Land Cruiser, so game drives follow the wildlife and the light rather than a fixed group timetable.",
      "It is a strong first Tanzania safari and the ideal safari half of a Tanzania safari and Zanzibar holiday: add four or five nights on the coast after the crater and you have a complete bush-and-beach trip.",
    ],
    blocks: [
      {
        type: "h2",
        text: "Tanzania Safari and Zanzibar Packages: Extend Your Trip to the Coast",
      },
      {
        type: "p",
        text: "Most travellers who book this northern circuit add Zanzibar at the end. After the Ngorongoro Crater you return to Arusha or Kilimanjaro International Airport, and a short flight takes you to Zanzibar for the beach half of the trip. We arrange the internal flight, transfers and beach accommodation so the whole holiday runs as one package.",
      },
      {
        type: "ul",
        items: [
          "[Zanzibar Island Holiday](/holiday-packages/zanzibar-island) — 6 days on the Spice Island with Stone Town, Kendwa or Nungwi beaches and a Mnemba Atoll snorkelling trip.",
          "[Tanzania Safari & Zanzibar Honeymoon](/honeymoon-packages/tanzania-safari-zanzibar) — a 14-day luxury honeymoon version with premium camps, a balloon safari and a Zanzibar beach villa.",
          "[Zanzibar Honeymoon Paradise](/honeymoon-packages/zanzibar-honeymoon) — a 7-day private-villa honeymoon if you want to focus on the island.",
          "[Zanzibar travel guide](/travel-guide/zanzibar-travel-guide) — beaches, Stone Town, the best time to travel and practical tips.",
        ],
      },
      {
        type: "p",
        text: "A typical **Tanzania safari and Zanzibar package** runs for 10 to 13 days: 5–7 days on safari followed by 4–6 nights in Zanzibar. Tell us your dates and we will match the safari length and beach resort to your budget and travel style.",
      },
      {
        type: "h2",
        text: "What to Expect on the 6-Day Northern Circuit Safari",
      },
      {
        type: "ul",
        items: [
          "**Tarangire National Park:** ancient baobab trees, large elephant herds and excellent dry-season game viewing along the river.",
          "**Lake Manyara National Park:** flamingos and other birdlife, groundwater forest and the park's famous tree-climbing lions.",
          "**Serengeti National Park:** open plains and big-cat country, with the Great Migration passing through depending on the season.",
          "**Ngorongoro Crater:** a full descent onto the crater floor for black rhino, lions, elephants, buffalo and flamingos on Lake Magadi.",
          "**Private 4x4 and guide:** a custom safari Land Cruiser, full-board meals and park fees arranged as part of the package.",
        ],
      },
      {
        type: "h2",
        text: "Best Time for a Tanzania Northern Circuit Safari",
      },
      {
        type: "p",
        text: "The northern circuit works year-round. The dry seasons from **June to October** and **January to February** offer easier game viewing, shorter grass and more comfortable driving, with the Great Migration in the northern Serengeti around July to October and calving on the southern plains around January to March. The green season from **November to May** brings lush scenery, fewer vehicles and lower rates, with afternoon showers. Wildlife is present in the Serengeti and Ngorongoro throughout the year, so the best month depends on whether you want migration drama, predator action or value.",
      },
      {
        type: "p",
        text: "Travelling with dietary requirements? We can pass vegetarian, Jain, halal or Indian-meal requests to the lodges and camps in advance — see our guide to [Kenya and Tanzania safaris with Indian food](/travel-guide/kenya-tanzania-safari-with-indian-food).",
      },
      { type: "h2", text: "Frequently Asked Questions" },
      { type: "faq" },
    ],
    faqs: [
      {
        q: "Can I combine this 6-day northern circuit safari with Zanzibar?",
        a: "Yes, and most of our travellers do. Add four to five nights in Zanzibar after the crater. You return to Arusha or Kilimanjaro airport and take a short scheduled flight to Zanzibar, which we book together with transfers and beach accommodation as one package.",
      },
      {
        q: "How many days do you need for the Tanzania northern circuit?",
        a: "Five to seven days is ideal for Tarangire, Lake Manyara, the Serengeti and the Ngorongoro Crater without rushing. Our 6-day itinerary covers all four, and extra nights can be added in the Serengeti or on Zanzibar.",
      },
      {
        q: "Does this safari include the Ngorongoro Crater?",
        a: "Yes. The 6-day itinerary includes a full descent into the Ngorongoro Crater, where you can see black rhino, lions, elephants, buffalo, hippos and flamingos. Crater fees and park entrance fees are included in the package.",
      },
      {
        q: "What is the best time to visit Tanzania's northern circuit?",
        a: "June to October and January to February are the driest and most comfortable months for game viewing. July to October is best for the northern Serengeti migration, January to March for calving on the southern plains, and the green season offers fewer crowds and lower rates.",
      },
      {
        q: "Is this a private or group safari?",
        a: "This itinerary is arranged as a tailor-made trip for your group with a private 4x4 Land Cruiser and professional English-speaking driver-guide. That means you can adjust the pace, lodge level and departure dates to suit you.",
      },
      {
        q: "Can you arrange Indian food on a Tanzania safari?",
        a: "Yes, with advance notice. We pass vegetarian, Jain, halal and Indian-meal requests to each lodge and camp and confirm what they can provide before you book. Larger lodges and camps near Arusha usually offer Indian dishes, and we can plan meals around specific dietary needs.",
      },
    ],
  },

  "kenya-tanzania-combo": {
    metaTitle: "12-Day Kenya & Tanzania Safari Package: Mara to Serengeti",
    metaDescription:
      "12-day Kenya and Tanzania safari package: Masai Mara, Lake Nakuru, Amboseli, Serengeti and Ngorongoro, private 4x4 guide, Indian food on request.",
    overview: [
      "This 12-day Kenya and Tanzania safari is the classic cross-border East African itinerary: the Masai Mara, Lake Nakuru, Lake Naivasha and Amboseli in Kenya, then Tarangire, Lake Manyara, the Serengeti and the Ngorongoro Crater in Tanzania. It begins in Nairobi and ends in Arusha, with a private 4x4 and driver-guide throughout, so you see eight of the region's best-known parks without booking separate trips.",
      "Both Kenyan and Tanzanian visas for the cross-border section are included, as are 11 nights of accommodation, full-board meals on safari, park entrance fees and the services of a professional guide. International and domestic flights, drinks, optional balloon flights and tips are extra. Because the trip is tailor-made, we can raise or lower the accommodation level, add beach nights in Zanzibar or adjust the length to suit your dates.",
    ],
    blocks: [
      {
        type: "h2",
        text: "Kenya and Tanzania Vacation Packages: What Makes This Trip Different",
      },
      {
        type: "p",
        text: "Most **Kenya and Tanzania vacation packages** concentrate on one country. This 12-day safari combines both in a single overland loop, which means you can compare the open grasslands of the Masai Mara with the Serengeti plains, Lake Nakuru's rhinos with the Ngorongoro Crater, and Amboseli's elephants beneath Kilimanjaro with Tarangire's baobabs. The cross-border crossing and both visas are handled for you, and you keep the same style of private vehicle, guide and tailor-made pace throughout.",
      },
      {
        type: "h2",
        text: "11-Day, 12-Day and 13-Day Northern Circuit Safari Options",
      },
      {
        type: "p",
        text: "Travellers often compare an **11-day**, **12-day** or **13-day northern circuit safari** while planning a Kenya–Tanzania combination. The difference is usually one or two nights, and small changes make a big difference to the pace:",
      },
      {
        type: "ul",
        items: [
          "**11 days:** trim one night — for example, one night at Lake Naivasha instead of two, or two nights in the Mara and two in the Serengeti. It works for travellers with tight flight dates.",
          "**12 days (this package):** the balanced version, with the Masai Mara, Lake Nakuru, Naivasha, Amboseli, Tarangire, Manyara, Serengeti and Ngorongoro in one continuous route.",
          "**13 days:** add a night in the Serengeti or Masai Mara for deeper game viewing, or a final night in Arusha before your flight home.",
          "**Pure Tanzania northern circuit:** if you want Tanzania only, our [6-Day Tanzania Northern Circuit Safari](/holiday-packages/tanzania-northern-circuit) covers Tarangire, Manyara, Serengeti and Ngorongoro and can be paired with [Zanzibar](/holiday-packages/zanzibar-island).",
          "**Kenya only:** for a shorter Kenya circuit, see the [7-Day Ultimate Kenya Safari](/holiday-packages/ultimate-kenya-safari).",
        ],
      },
      {
        type: "p",
        text: "Tell us your dates and what matters most — big cats, the migration, rhinos, landscapes or photography — and we will recommend the length that gives you the best trip rather than the longest itinerary.",
      },
      {
        type: "h2",
        text: "Kenya and Tanzania Safari with Indian Food",
      },
      {
        type: "p",
        text: "Indian travellers are a valued part of our guest list, and we regularly arrange **Kenya and Tanzania safari packages with Indian food**. Kenyan and Tanzanian lodges and camps are generally used to preparing vegetarian, Jain, halal and Indian meals when they are told in advance: expect dal, rice, chapati or roti, vegetable curries, paneer dishes and fresh fruit at many larger lodges, with dedicated chefs at some camps. City hotels in Nairobi and Arusha also have Indian restaurants nearby.",
      },
      {
        type: "p",
        text: "We pass your dietary requirements to every lodge and camp before booking, confirm in writing what each property can provide, and plan meal stops on travel days so you are not caught without suitable food. Because kitchens differ by property, we confirm availability for your specific itinerary rather than promising the same menu everywhere. Read our full guide to [Kenya and Tanzania safaris with Indian food](/travel-guide/kenya-tanzania-safari-with-indian-food) for meal-planning tips, Jain and vegetarian advice and sample dishes.",
      },
      {
        type: "h2",
        text: "Best Time for a Kenya and Tanzania Combo Safari",
      },
      {
        type: "p",
        text: "This combination works in most months because the two countries' wildlife calendars overlap. **July to October** is the classic window: the Great Migration is in the Masai Mara and northern Serengeti, the weather is dry and roads are easy. **January to February** brings calving season and strong predator action, with fewer vehicles than the migration peak. The **green season (March to May and November)** offers lush scenery, excellent birding, lower rates and quieter parks, with a higher chance of afternoon showers. The Serengeti herds move through the year, so we will advise the best routing for your exact dates.",
      },
      {
        type: "h2",
        text: "Frequently Asked Questions",
      },
      { type: "faq" },
    ],
    faqs: [
      {
        q: "How many days do you need for a Kenya and Tanzania safari?",
        a: "Ten to fourteen days is ideal for combining both countries without rushing. This 12-day itinerary covers eight parks across Kenya and Tanzania, including the Masai Mara, Serengeti, Ngorongoro Crater, Amboseli and Lake Nakuru. Shorter trips of eight to ten days can focus on one country or a tighter cross-border route.",
      },
      {
        q: "What is the difference between an 11-day, 12-day and 13-day northern circuit safari?",
        a: "The difference is usually one or two nights. An 11-day version trims a night from Lake Naivasha, the Mara or the Serengeti; this 12-day version balances all eight parks; a 13-day version adds an extra night in the Serengeti or Mara, or a night in Arusha before flying home. We'll recommend the length that suits your dates and priorities.",
      },
      {
        q: "Can you arrange Indian food on a Kenya and Tanzania safari?",
        a: "Yes. Tell us whether you need vegetarian, Jain, halal or Indian meals and we will pass the request to each lodge and camp before booking and confirm what each property can provide in writing. Larger lodges often prepare dal, rice, chapati, vegetable curries, paneer and fresh fruit, and we plan meal stops on travel days. City hotels in Nairobi and Arusha also have Indian restaurants nearby.",
      },
      {
        q: "Is this Kenya/Tanzania combo safari private?",
        a: "Yes, the itinerary is tailor-made for your group with a private 4x4 safari Land Cruiser and a professional English-speaking driver-guide. You can adjust the pace, accommodation level, number of days and activities to suit your group.",
      },
      {
        q: "What is included in the 12-day Kenya and Tanzania safari package?",
        a: "The package includes 11 nights of accommodation, full-board meals on safari, a custom 4x4 Land Cruiser with a professional driver-guide, park entrance fees, and both Kenyan and Tanzanian visas for the cross-border section. International and domestic flights, drinks, optional hot-air balloon flights and tips are not included.",
      },
      {
        q: "What is the best time to visit Kenya and Tanzania?",
        a: "July to October is best for the Great Migration and dry-season game viewing in both countries. January to February brings calving season and strong predator action with fewer crowds. The green season from March to May and November offers lower rates, lush scenery and fewer vehicles, with afternoon showers.",
      },
    ],
  },

  "masai-mara-luxury-safari-4-days": {
    metaTitle: "4-Day Masai Mara Luxury Safari Package",
    metaDescription:
      "Luxury 4-day Masai Mara safari from Nairobi: private 4x4 game drives, premium conservancy camp such as Kichwa Tembo or similar, tailor-made dates.",
    overview: [
      "This 4-day Masai Mara luxury safari is a private, unhurried introduction to Kenya's most famous reserve. You stay at &Beyond Kichwa Tembo Tented Camp or an equivalent premium camp on a private concession overlooking the Mara plains, with gourmet dining, attentive service and game drives timed to the light rather than a group schedule.",
      "The trip can be customised around your dates: add a night, upgrade to a fly-in routing from Wilson Airport, pair the Mara with Lake Naivasha or Amboseli, or end with a few days on the Kenyan coast. Tell us what you have in mind and we will shape the itinerary and confirm the current rates for your travel window.",
    ],
    blocks: [
      {
        type: "h2",
        text: "What to Expect on the 4-Day Masai Mara Luxury Safari",
      },
      {
        type: "p",
        text: "The Maasai Mara's private conservancies are the heart of a luxury Mara safari. Unlike the national reserve, conservancies limit vehicle numbers and usually allow night drives, walking safaris and off-road viewing, so sightings feel private even in peak season. A typical day starts with a dawn game drive, returns to camp for a long breakfast and a rest through the heat of the day, then heads out again in the late afternoon for sundowners on the plains.",
      },
      {
        type: "p",
        text: "The Mara is resident big-cat country all year, with lions, leopards and cheetahs as well as elephants, buffalo and rhino. From July to October the Great Migration brings wildebeest and zebra herds into the ecosystem, and January to February brings calving-season predator action. Our guide to the [best time to visit the Masai Mara](/travel-guide/best-time-to-visit-masai-mara) breaks the year down month by month, and our [luxury Kenya safari guide](/travel-guide/luxury-safari-lodges-kenya) explains what to look for in a 5-star camp.",
      },
      { type: "h2", text: "Frequently Asked Questions" },
      { type: "faq" },
    ],
    faqs: [
      {
        q: "How much does a 4-day Masai Mara luxury safari cost?",
        a: "The price depends on your dates, camps, whether you drive or fly and how many people travel together. As a rough guide, luxury safari travel in Kenya starts around US$500–750 per person per day at entry-level luxury and rises to US$900–1,500+ per person per day at top-tier conservancy camps during peak season. Send us your dates and we will reply with a written day-by-day quote.",
      },
      {
        q: "What is included in the 4-day Masai Mara luxury safari?",
        a: "Inclusions typically cover three nights at &Beyond Kichwa Tembo Tented Camp or an equivalent premium camp, meals as specified, a private 4x4 safari vehicle with a professional driver-guide, park and conservancy fees, drinking water on game drives and transfers. International flights, drinks not listed on your quote, gratuities and optional extras such as a balloon safari are usually additional.",
      },
      {
        q: "Can I fly to the Masai Mara for this 4-day safari?",
        a: "Yes. Driving from Nairobi takes roughly five to six hours each way, while a light-aircraft flight from Wilson Airport takes around 45 minutes to an hour to a Mara airstrip. Flying saves two long road days and can be arranged as an upgrade; your camp transfer from the airstrip is included.",
      },
      {
        q: "Which luxury camps are used for this safari?",
        a: "The itinerary features &Beyond Kichwa Tembo Tented Camp or a similar premium conservancy camp. Depending on availability and your budget we may propose alternatives such as Mara Bushtops, Bateleur Camp or another Mara conservancy property. We confirm the exact camp and room category in your written quote before you book.",
      },
      {
        q: "Can I extend the 4-day Masai Mara safari?",
        a: "Yes. Common extensions include an extra night in the Mara, a night at Lake Naivasha or Lake Nakuru, Amboseli for elephants beneath Kilimanjaro, or a beach stay in Diani or Zanzibar. We can also connect it with a Tanzania northern-circuit safari.",
      },
      {
        q: "Is the Masai Mara luxury safari private?",
        a: "Yes, this is a tailor-made private trip for your group, with your own vehicle and guide and a flexible daily schedule. Nothing is shared with other travellers, and the pace can be adjusted around children, photographers or honeymooners.",
      },
    ],
  },
};

export const HONEYMOON_CONTENT: Record<string, PackageContentOverride> = {
  "tanzania-safari-zanzibar": {
    metaTitle: "Tanzania Safari & Zanzibar Honeymoon: 14 Days",
    metaDescription:
      "14-day Tanzania safari and Zanzibar honeymoon: Serengeti, Ngorongoro Crater, Tarangire, balloon safari and a luxury Zanzibar beach villa for two.",
    overview: [
      "This 14-day Tanzania safari and Zanzibar honeymoon is designed for couples who want both a proper safari and a proper beach holiday. You spend the first half exploring Tarangire, Lake Manyara, the Serengeti and the Ngorongoro Crater from luxury safari camps, with a champagne balloon safari over the Serengeti and private bush dining along the way, then fly to Zanzibar for six nights in a beach villa with spa time, a dhow cruise and a final barefoot dinner by the Indian Ocean.",
      "Everything is private and paced for two: a private 4x4 and guide on safari, internal bush flights between the Serengeti and the coast, airport transfers and a 24/7 guide and concierge. Because the itinerary is tailor-made, we can adjust the balance between safari and beach, upgrade camps, or add nights in Stone Town.",
    ],
    blocks: [
      {
        type: "h2",
        text: "Why Choose a Tanzania Safari and Zanzibar Honeymoon?",
      },
      {
        type: "p",
        text: "Tanzania and Zanzibar make one of the most complete honeymoon combinations in Africa: world-class Big Five game viewing in the Serengeti and Ngorongoro, followed by warm turquoise water, white sand and Swahili culture on the Spice Island. The two halves complement each other — early mornings and dramatic landscapes on safari, then long, unhurried days with nothing more strenuous than a swim or a spa treatment.",
      },
      {
        type: "ul",
        items: [
          "**Serengeti National Park:** open plains, big cats and the Great Migration depending on the season, with a champagne balloon safari at sunrise.",
          "**Ngorongoro Crater:** a full descent onto the crater floor for black rhino, lions, elephants and flamingos.",
          "**Tarangire and Lake Manyara:** baobabs, elephant herds and Rift Valley birdlife at the start of the safari.",
          "**Zanzibar:** six nights in a beach villa, Stone Town and spice tours, a sunset dhow cruise and a private beach dinner.",
          "**Private guiding throughout:** a private 4x4, internal flights and transfers arranged for the two of you.",
        ],
      },
      {
        type: "h2",
        text: "Tanzania Safari and Beach Honeymoon: When to Travel",
      },
      {
        type: "p",
        text: "June to October is the most popular window: dry weather, excellent game viewing in the northern Serengeti and ideal beach conditions in Zanzibar. January and February are also excellent, with calving season on the southern Serengeti plains, fewer vehicles and warm beach days. The green season from March to May brings lower rates, lush scenery and dramatic skies, with occasional afternoon rain. Because this is a honeymoon, we will also tell you which months give you the quietest camps and the best value for your budget.",
      },
      {
        type: "h2",
        text: "More Honeymoon and Zanzibar Options",
      },
      {
        type: "ul",
        items: [
          "[All Honeymoon Packages](/honeymoon-packages) — compare safari-and-beach, mountain and beach-only honeymoons.",
          "[Zanzibar Honeymoon Paradise](/honeymoon-packages/zanzibar-honeymoon) — a 7-day private-villa honeymoon on the Spice Island if you want to focus on the beach.",
          "[Zanzibar Island Holiday](/holiday-packages/zanzibar-island) — a shorter 6-day island stay that can be added to any safari.",
          "[Zanzibar Travel Guide](/travel-guide/zanzibar-travel-guide) — the best beaches, Stone Town and practical tips for the island half of your trip.",
        ],
      },
      {
        type: "h2",
        text: "Dietary Requirements and Special Requests",
      },
      {
        type: "p",
        text: "Honeymoon camps and Zanzibar resorts handle vegetarian, Jain, halal and Indian dietary requests well when they are told in advance. We pass your requirements to every property and confirm details before you travel. See our guide to [Kenya and Tanzania safaris with Indian food](/travel-guide/kenya-tanzania-safari-with-indian-food) for more detail. We can also arrange honeymoon extras such as a private candlelit dinner, spa treatments, a room upgrade or a surprise celebration — just tell us when you enquire.",
      },
      { type: "h2", text: "Frequently Asked Questions" },
      { type: "faq" },
    ],
    faqs: [
      {
        q: "How much does a Tanzania safari and Zanzibar honeymoon cost?",
        a: "It depends on your travel dates, safari camps, beach resort and how many nights you choose. Luxury safari-and-beach honeymoons in Tanzania and Zanzibar typically start from around US$6,000–10,000 per person for a two-week trip, with top-tier camps and peak-season flights pushing the total higher. Send us your dates and budget and we will prepare a detailed quote.",
      },
      {
        q: "How many days do you need for a Tanzania safari and Zanzibar honeymoon?",
        a: "Ten to fourteen days works best. This 14-day itinerary gives eight nights on safari and six nights in Zanzibar, which allows the Serengeti, Ngorongoro, Tarangire and Lake Manyara without rushing, plus a proper beach stay. Shorter 10-day versions focus on the Serengeti and Ngorongoro with four nights in Zanzibar.",
      },
      {
        q: "What is the best time to visit Tanzania and Zanzibar for a honeymoon?",
        a: "June to October and January to February are the best months, combining dry safari weather with sunny beach days in Zanzibar. July to October is busiest and best for the northern Serengeti migration; January and February bring calving season and fewer crowds. The green season from March to May offers lower rates and lush scenery with some rain.",
      },
      {
        q: "What is included in the 14-day Tanzania safari and Zanzibar honeymoon?",
        a: "The package includes all accommodation in luxury safari camps and a Zanzibar beach resort, full board on safari, all park and crater fees, a private 4x4 and guide, internal flights including the flight to Zanzibar, a balloon safari, a dhow cruise, airport transfers and 24/7 concierge support. International flights, visas, travel insurance, spa treatments beyond those listed and gratuities are usually extra.",
      },
      {
        q: "Can we add Indian or vegetarian food to our honeymoon?",
        a: "Yes. Tell us your dietary requirements when you enquire and we will pass them to every safari camp and the Zanzibar resort, then confirm what each property can provide before booking. Vegetarian, Jain, halal and Indian meals are available at many properties with advance notice.",
      },
      {
        q: "Can we customise the safari and beach split?",
        a: "Yes. This itinerary is a starting point. We can add or remove safari nights, extend your Zanzibar stay, swap camps for different styles or budgets, add a night in Stone Town or arrange private dining and spa experiences for your honeymoon.",
      },
    ],
  },

  "zanzibar-honeymoon": {
    metaTitle: "Zanzibar Honeymoon Packages: 7-Day Private Villa",
    metaDescription:
      "7-day Zanzibar honeymoon package: private beach villa with infinity pool, Stone Town and spice tour, dhow cruise, spa treatment and candlelit beach dinners.",
    overview: [
      "This 7-day Zanzibar honeymoon is a beach-first escape built around a private villa with its own infinity pool overlooking the Indian Ocean. Days are for swimming, snorkelling, a Stone Town and spice-plantation tour, a dhow cruise and a couple's beachside massage; evenings are for candlelit dinners on the sand and sunset drinks on the terrace.",
      "It works beautifully on its own or as the beach half of a longer safari-and-beach honeymoon. If you would like to add a Tanzania safari before the island, see our [Tanzania Safari & Zanzibar Honeymoon](/honeymoon-packages/tanzania-safari-zanzibar) or ask us to build a hybrid.",
    ],
    blocks: [
      {
        type: "h2",
        text: "What Makes This Zanzibar Honeymoon Special",
      },
      {
        type: "ul",
        items: [
          "**Private beach villa with infinity pool:** space, privacy and an ocean view, with breakfast and romantic dinners arranged for two.",
          "**Stone Town and spice tour:** a guided walk through the old fort, markets and carved doors, plus a spice plantation visit.",
          "**Prison Island and snorkelling:** giant Aldabra tortoises and colourful reef fish on a half-day boat trip.",
          "**Dhow cruise and beachside massage:** a sunset sail and a spa treatment for each of you.",
          "**Easy extension:** add a Tanzania northern-circuit safari before the beach, or a night in Stone Town.",
        ],
      },
      {
        type: "h2",
        text: "Zanzibar Honeymoon Packages: Best Time to Travel",
      },
      {
        type: "p",
        text: "The driest, sunniest months in Zanzibar are June to October and January to February, with warm water and excellent snorkelling conditions. March to May is the long-rains season with lower rates and short heavy downpours; November and December bring brief showers and higher humidity. See our [Zanzibar travel guide](/travel-guide/zanzibar-travel-guide) for beach-by-beach advice, and browse all [honeymoon packages](/honeymoon-packages) for more romantic escapes.",
      },
      { type: "h2", text: "Frequently Asked Questions" },
      { type: "faq" },
    ],
    faqs: [
      {
        q: "How much does a 7-day Zanzibar honeymoon cost?",
        a: "Prices depend on the season, the villa category and your flight dates. As a guide, a seven-day private-villa honeymoon with half board, transfers, excursions and a spa treatment typically starts from around US$2,500–4,500 per person outside peak season, rising over Christmas, New Year and the July–August holidays. Ask us for a tailored quote for your dates.",
      },
      {
        q: "What is included in the 7-day Zanzibar honeymoon package?",
        a: "The package includes six nights in a private beach villa with an infinity pool, breakfast and dinner daily, airport transfers, a guided Stone Town and spice plantation tour, a Prison Island and snorkelling trip, a dhow excursion and one spa treatment per person. International flights, lunch, drinks and travel insurance are usually extra.",
      },
      {
        q: "Can we combine this Zanzibar honeymoon with a safari?",
        a: "Yes. Add a 4–7 day Tanzania northern-circuit safari before the beach, or choose our 14-day Tanzania Safari & Zanzibar Honeymoon which combines the Serengeti, Ngorongoro Crater and beach villa time. We arrange the flights, transfers and lodges as one package.",
      },
      {
        q: "Which part of Zanzibar is best for a honeymoon?",
        a: "The north coast around Nungwi and Kendwa is best for all-tide swimming, sunsets and resort choice; the north-east coast near Matemwe suits quieter luxury and snorkelling at Mnemba Atoll; and the east coast around Paje and Jambiani is windier and more laid-back. Stone Town is worth a night or a day trip for culture and food.",
      },
      {
        q: "Is Zanzibar a good honeymoon destination?",
        a: "Yes. Zanzibar offers white-sand beaches, warm turquoise water, private villas and resorts, romantic dhow cruises and candlelit dinners, plus the history and food of Stone Town. It is easy to reach from Nairobi, Dar es Salaam and international hubs, and combines naturally with a Tanzania safari.",
      },
    ],
  },
};

export function getPackageContent(slug: string): PackageContentOverride | undefined {
  return PACKAGE_CONTENT[slug];
}

export function getHoneymoonContent(slug: string): PackageContentOverride | undefined {
  return HONEYMOON_CONTENT[slug];
}
