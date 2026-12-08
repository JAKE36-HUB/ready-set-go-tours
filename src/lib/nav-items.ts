import { NAV_ITEMS } from "@/lib/constants";
import { PAYMENT_PLAN_PATH } from "@/lib/payment-plans";

type NavChild = { label: string; href: string };
type NavGroup = { label: string; href: string; children: NavChild[] };
type NavItem = {
  label: string;
  href: string;
  children?: NavChild[];
  /** Optional grouped links rendered as columns in the desktop dropdown. */
  groups?: NavGroup[];
};

const paymentLink: NavChild = { label: "Lipa Mdogo Mdogo", href: PAYMENT_PLAN_PATH };

/**
 * Safaris dropdown, grouped by country so every category filter is reachable
 * from the navbar.
 */
const SAFARIS_GROUPS: NavGroup[] = [
  {
    label: "Kenya Safaris",
    href: "/holiday-packages?country=kenya",
    children: [
      { label: "All Kenya Safaris", href: "/holiday-packages?country=kenya" },
      { label: "Group Safaris", href: "/holiday-packages?country=kenya&type=group" },
      { label: "Luxury Safaris", href: "/holiday-packages?country=kenya&type=luxury" },
      { label: "Mountain Treks", href: "/holiday-packages?country=kenya&type=mountain" },
    ],
  },
  {
    label: "Tanzania Safaris",
    href: "/holiday-packages?country=tanzania",
    children: [
      { label: "All Tanzania Safaris", href: "/holiday-packages?country=tanzania" },
      { label: "Private Safaris", href: "/holiday-packages?country=tanzania&type=safari" },
      { label: "Luxury Safaris", href: "/holiday-packages?country=tanzania&type=luxury" },
      { label: "Kilimanjaro Treks", href: "/holiday-packages?country=tanzania&type=mountain" },
    ],
  },
  {
    label: "Cross-Border & Offers",
    href: "/holiday-packages?country=kenya-tanzania",
    children: [
      { label: "Kenya & Tanzania Combo", href: "/holiday-packages?country=kenya-tanzania" },
      { label: "All Safaris", href: "/holiday-packages" },
      { label: "Deals", href: "/deals" },
      paymentLink,
    ],
  },
];

const SAFARIS_ITEM: NavItem = {
  label: "Safaris",
  href: "/holiday-packages",
  children: [
    { label: "All Safaris", href: "/holiday-packages" },
    { label: "Kenya Safaris", href: "/holiday-packages?country=kenya" },
    { label: "Kenya Group Safaris", href: "/holiday-packages?country=kenya&type=group" },
    { label: "Kenya Luxury Safaris", href: "/holiday-packages?country=kenya&type=luxury" },
    { label: "Kenya Mountain Treks", href: "/holiday-packages?country=kenya&type=mountain" },
    { label: "Tanzania Safaris", href: "/holiday-packages?country=tanzania" },
    { label: "Tanzania Private Safaris", href: "/holiday-packages?country=tanzania&type=safari" },
    { label: "Tanzania Luxury Safaris", href: "/holiday-packages?country=tanzania&type=luxury" },
    { label: "Kilimanjaro Treks", href: "/holiday-packages?country=tanzania&type=mountain" },
    { label: "Kenya & Tanzania Combos", href: "/holiday-packages?country=kenya-tanzania" },
    { label: "Deals", href: "/deals" },
    paymentLink,
  ],
  groups: SAFARIS_GROUPS,
};

/**
 * Public navigation with the country-grouped Safari menu and the payment-plan
 * page added at runtime.
 *
 * Keeping this out of `constants.ts` lets these features ship on their own,
 * without dragging unrelated work-in-progress content into the same change.
 */
export const SITE_NAV_ITEMS: NavItem[] = NAV_ITEMS.map((item) =>
  item.href === "/holiday-packages" ? SAFARIS_ITEM : item
);
