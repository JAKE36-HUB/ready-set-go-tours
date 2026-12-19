export interface GuideRelatedPackage {
  name: string;
  href: string;
  blurb: string;
}

/**
 * Curated safari suggestions shown at the bottom of each travel guide.
 * Keeps guide content connected to relevant booking pages for visitors and
 * internal linking. Every href must point at a live, non-hidden page.
 */
export const GUIDE_RELATED_PACKAGES: Record<string, GuideRelatedPackage[]> = {
  "best-time-to-visit-masai-mara": [
    {
      name: "3 Days Maasai Mara Group Safari",
      href: "/holiday-packages/maasai-mara-3-days-group",
      blurb: "Budget-friendly daily group departures focused on the Mara.",
    },
    {
      name: "4 Days Masai Mara Luxury Safari",
      href: "/holiday-packages/masai-mara-luxury-safari-4-days",
      blurb: "A private luxury stay in a Mara conservancy.",
    },
    {
      name: "8 Days Mara, Nakuru, Naivasha & Amboseli Group Safari",
      href: "/holiday-packages/mara-nakuru-naivasha-amboseli-8-days-group",
      blurb: "Combine the Mara with Kenya's other classic parks.",
    },
  ],
  "kilimanjaro-climbing-tips": [
    {
      name: "6-Day Kilimanjaro Machame Route",
      href: "/holiday-packages/kilimanjaro-machame-6-days",
      blurb: "The classic Whiskey Route with a full acclimatisation profile.",
    },
    {
      name: "7-Day Kilimanjaro Machame Route",
      href: "/holiday-packages/kilimanjaro-machame-7-days",
      blurb: "An extra day on the mountain for better summit odds.",
    },
    {
      name: "8-Day Kilimanjaro Lemosho Route",
      href: "/holiday-packages/kilimanjaro-lemosho-8-days",
      blurb: "A quieter western approach with a gradual ascent.",
    },
  ],
  "zanzibar-travel-guide": [
    {
      name: "Zanzibar Island Holiday",
      href: "/holiday-packages/zanzibar-island",
      blurb: "Beach time on the Spice Island after your safari.",
    },
    {
      name: "Zanzibar Honeymoon Paradise",
      href: "/honeymoon-packages/zanzibar-honeymoon",
      blurb: "A romantic island escape built around Zanzibar.",
    },
    {
      name: "Tanzania Safari & Zanzibar Honeymoon",
      href: "/honeymoon-packages/tanzania-safari-zanzibar",
      blurb: "Combine a northern-circuit safari with Zanzibar beaches.",
    },
  ],
  "kenya-safari-packing-list": [
    {
      name: "4-Day Mara & Nakuru Group Safari",
      href: "/holiday-packages/mara-nakuru-4-days-group",
      blurb: "A short, easy-to-pack Kenya introduction.",
    },
    {
      name: "Amboseli & Tsavo Safari",
      href: "/holiday-packages/amboseli-tsavo-gateway",
      blurb: "Elephants, Kilimanjaro views and the red elephants of Tsavo.",
    },
    {
      name: "7-Day Ultimate Kenya Safari",
      href: "/holiday-packages/ultimate-kenya-safari",
      blurb: "Mara, Nakuru, Naivasha and Amboseli in one trip.",
    },
  ],
  "great-migration-facts": [
    {
      name: "3 Days Great Wildebeest Migration Season",
      href: "/deals/great-wildebeest-migration",
      blurb: "A focused Mara safari timed for the migration season.",
    },
    {
      name: "5 Days Great Calving Season Safari",
      href: "/holiday-packages/great-calving-season-safari-5-days",
      blurb: "Ndutu calving season on the southern Serengeti plains.",
    },
    {
      name: "12 Days Kenya/Tanzania Safari",
      href: "/holiday-packages/kenya-tanzania-combo",
      blurb: "Follow the migration corridor across both countries.",
    },
  ],
  "luxury-safari-lodges-kenya": [
    {
      name: "4 Days Masai Mara Luxury Safari",
      href: "/holiday-packages/masai-mara-luxury-safari-4-days",
      blurb: "A private luxury camp stay on a Mara conservancy.",
    },
    {
      name: "3-Day Ritz-Carlton Masai Mara Fly-in",
      href: "/holiday-packages/3-days-ritz-carlton-masai-mara-flying-package",
      blurb: "Fly-in luxury with flights and private game drives included.",
    },
    {
      name: "Serengeti & Ngorongoro Luxury Safari",
      href: "/holiday-packages/tanzania-luxury-serengeti-ngorongoro",
      blurb: "Premium lodges across Tanzania's northern circuit.",
    },
  ],
  "maasai-culture-guide": [
    {
      name: "4-Day Mara & Nakuru Group Safari",
      href: "/holiday-packages/mara-nakuru-4-days-group",
      blurb: "Game drives in the Mara and Lake Nakuru.",
    },
    {
      name: "5-Day Mara, Nakuru & Naivasha Group Safari",
      href: "/holiday-packages/mara-nakuru-naivasha-5-days-group",
      blurb: "Add a Lake Naivasha boat ride to your Mara safari.",
    },
    {
      name: "6-Day Mara, Nakuru & Amboseli Safari",
      href: "/holiday-packages/mara-nakuru-amboseli-6-days-group",
      blurb: "Pair Maasai country with Amboseli's elephant herds.",
    },
  ],
  "diani-beach-guide": [
    {
      name: "Diani Beach Holiday",
      href: "/holiday-packages/diani-beach",
      blurb: "A relaxed stay on Kenya's Indian Ocean coast.",
    },
    {
      name: "Diani Beach Honeymoon",
      href: "/honeymoon-packages/diani-beach-honeymoon",
      blurb: "A romantic beach escape on Diani's white sand.",
    },
    {
      name: "All Beach Holidays",
      href: "/beach-holidays",
      blurb: "Compare Diani, Zanzibar and other coastal escapes.",
    },
  ],
  "amboseli-vs-masai-mara": [
    {
      name: "6-Day Mara, Nakuru & Amboseli Safari",
      href: "/holiday-packages/mara-nakuru-amboseli-6-days-group",
      blurb: "See both Amboseli and the Masai Mara on one trip.",
    },
    {
      name: "Amboseli & Tsavo Safari",
      href: "/holiday-packages/amboseli-tsavo-gateway",
      blurb: "Southern Kenya's elephants, Kilimanjaro and Tsavo.",
    },
    {
      name: "7-Day Ultimate Kenya Safari",
      href: "/holiday-packages/ultimate-kenya-safari",
      blurb: "A full Kenya circuit including both parks.",
    },
  ],
  "sustainable-tourism-kenya": [
    {
      name: "8 Days Mara, Nakuru, Naivasha & Amboseli Group Safari",
      href: "/holiday-packages/mara-nakuru-naivasha-amboseli-8-days-group",
      blurb: "A small-group circuit through Kenya's best-known parks.",
    },
    {
      name: "12 Days Kenya/Tanzania Safari",
      href: "/holiday-packages/kenya-tanzania-combo",
      blurb: "A cross-border journey through the Mara and Serengeti.",
    },
    {
      name: "5 Days Great Calving Season Safari",
      href: "/holiday-packages/great-calving-season-safari-5-days",
      blurb: "Time a Serengeti trip around the calving season.",
    },
  ],
  "kenya-tanzania-safari-with-indian-food": [
    {
      name: "12 Days Kenya/Tanzania Safari",
      href: "/holiday-packages/kenya-tanzania-combo",
      blurb: "Mara, Serengeti and Ngorongoro with Indian meals arranged at each lodge.",
    },
    {
      name: "6-Day Tanzania Northern Circuit Safari",
      href: "/holiday-packages/tanzania-northern-circuit",
      blurb: "Tarangire, Manyara, Serengeti and Ngorongoro, with Zanzibar add-on.",
    },
    {
      name: "Zanzibar Island Holiday",
      href: "/holiday-packages/zanzibar-island",
      blurb: "Beach days with Swahili-Indian flavours and resort meal planning.",
    },
  ],
};
