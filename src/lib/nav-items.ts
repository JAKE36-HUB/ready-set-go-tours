import { NAV_ITEMS, PLAN_SAFARI_ROUTE } from "@/lib/constants";
import { PAYMENT_PLAN_PATH } from "@/lib/payment-plans";

type NavChild = { label: string; href: string; description?: string };
type NavGroup = {
  label: string;
  /** Friendly one-line explanation shown under the group heading. */
  helper?: string;
  href: string;
  children: NavChild[];
};
type NavItem = {
  label: string;
  href: string;
  children?: NavChild[];
  /** Optional grouped links rendered as columns in the desktop dropdown. */
  groups?: NavGroup[];
};

const paymentLink: NavChild = {
  label: "Pay in instalments",
  href: PAYMENT_PLAN_PATH,
  description: "Spread the cost with Lipa Mdogo Mdogo",
};

/**
 * Safaris menu, organised the way visitors actually think:
 * 1) Where do you want to go?
 * 2) How do you like to travel?
 * 3) Deals & help choosing
 *
 * Each link appears once. The group heading is not a link (the first card
 * in each group is the "view all" link for that group), which removes the
 * old duplication where the heading and first item pointed to the same URL.
 * All URLs preserve the existing filtered listings, so nothing breaks:
 * destination cards use ?country=, travel-style cards use ?type=, and the
 * packages page already lets visitors combine both filters.
 */
const SAFARIS_GROUPS: NavGroup[] = [
  {
    label: "Where do you want to go?",
    helper: "Pick a destination to see safaris there",
    href: "/holiday-packages?country=kenya",
    children: [
      {
        label: "Kenya safaris",
        href: "/holiday-packages?country=kenya",
        description: "Masai Mara, Amboseli, Tsavo, Samburu & the coast",
      },
      {
        label: "Tanzania safaris",
        href: "/holiday-packages?country=tanzania",
        description: "Serengeti, Ngorongoro, Tarangire, Zanzibar & Kilimanjaro",
      },
      {
        label: "Kenya & Tanzania",
        href: "/holiday-packages?country=kenya-tanzania",
        description: "One trip, two countries — our most popular route",
      },
    ],
  },
  {
    label: "How do you like to travel?",
    helper: "You can fine-tune this on the next page",
    href: "/holiday-packages?type=safari",
    children: [
      {
        label: "Private safaris",
        href: "/holiday-packages?type=safari",
        description: "Just you and your family or friends, at your own pace",
      },
      {
        label: "Join a group",
        href: "/holiday-packages?type=group",
        description: "Travel with other guests — friendly and great value",
      },
      {
        label: "Luxury safaris",
        href: "/holiday-packages?type=luxury",
        description: "Premium lodges, extra comfort & personal service",
      },
      {
        label: "Mountain treks",
        href: "/holiday-packages?type=mountain",
        description: "Kilimanjaro & Mount Kenya climbs with expert guides",
      },
      {
        label: "Beach holidays",
        href: "/holiday-packages?type=beach",
        description: "Add Diani or Zanzibar before or after your safari",
      },
    ],
  },
  {
    label: "Deals & help choosing",
    helper: "Not sure yet? Start here",
    href: "/holiday-packages",
    children: [
      {
        label: "All safaris",
        href: "/holiday-packages",
        description: "See everything, then filter by country & style",
      },
      {
        label: "Safari deals",
        href: "/deals",
        description: "Current offers — limited-time savings",
      },
      paymentLink,
      {
        label: "Help me choose",
        href: PLAN_SAFARI_ROUTE,
        description: "Tell us your dates & budget, we'll recommend a trip",
      },
    ],
  },
];

const SAFARIS_ITEM: NavItem = {
  label: "Safaris",
  href: "/holiday-packages",
  children: [
    { label: "All Safaris", href: "/holiday-packages" },
    { label: "Kenya Safaris", href: "/holiday-packages?country=kenya" },
    { label: "Tanzania Safaris", href: "/holiday-packages?country=tanzania" },
    { label: "Kenya & Tanzania", href: "/holiday-packages?country=kenya-tanzania" },
    { label: "Private Safaris", href: "/holiday-packages?type=safari" },
    { label: "Group Safaris", href: "/holiday-packages?type=group" },
    { label: "Luxury Safaris", href: "/holiday-packages?type=luxury" },
    { label: "Mountain Treks", href: "/holiday-packages?type=mountain" },
    { label: "Beach Holidays", href: "/holiday-packages?type=beach" },
    { label: "Deals", href: "/deals" },
    paymentLink,
  ],
  groups: SAFARIS_GROUPS,
};

/**
 * Public navigation with the friendly, grouped Safari menu and the
 * payment-plan page added at runtime.
 *
 * Keeping this out of `constants.ts` lets these features ship on their own,
 * without dragging unrelated work-in-progress content into the same change.
 */
export const SITE_NAV_ITEMS: NavItem[] = NAV_ITEMS.map((item) =>
  item.href === "/holiday-packages" ? SAFARIS_ITEM : item
);
