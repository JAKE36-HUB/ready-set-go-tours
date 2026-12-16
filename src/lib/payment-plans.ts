/**
 * Content for the Lipa Mdogo Mdogo (pay in instalments) page.
 *
 * Kept in one place so the payment page, package callouts, homepage promo and
 * search index all describe the same policy. The deposit and balance terms are
 * read from PAYMENT_POLICY in constants so the wording never drifts.
 */

export const PAYMENT_PLAN_PATH = "/lipa-mdogo-mdogo";

/** Share of the trip cost paid up front to confirm a booking. */
export const PAYMENT_PLAN_DEPOSIT_RATE = 0.3;

/** Suggested plan lengths, in months. */
export const PAYMENT_PLAN_MONTHS = [3, 6, 9, 12] as const;

/** One-line eligibility statement reused across the site. */
export const PAYMENT_PLAN_ELIGIBILITY =
  "Available on every package on our site — safaris, honeymoons, beach holidays and mountain treks.";

export const PAYMENT_PLAN_STEPS = [
  {
    title: "Pick any package",
    description:
      "Every safari, honeymoon, beach holiday and trek on the site is eligible, or tell us the trip you have in mind. We confirm the final cost before any payment is due.",
  },
  {
    title: "Secure it with 30%",
    description:
      "A 30% deposit confirms your booking and lets us hold the camps, lodges and park arrangements. Your written plan then shows exactly what is left to pay.",
  },
  {
    title: "Pay little by little",
    description:
      "Spread the balance over 3 to 12 monthly instalments, timed around your payday if that helps. There is no interest and no arrangement fee.",
  },
  {
    title: "Clear the balance and go",
    description:
      "The final instalment is due 30 days before departure. Once everything is settled we send your confirmed itinerary, vouchers and travel documents.",
  },
] as const;

export const PAYMENT_PLAN_BENEFITS = [
  "Works on any package on our site — not just selected trips",
  "0% interest — you pay the trip price, nothing more",
  "30% deposit confirms your dates and accommodation",
  "3 to 12 monthly instalments, or fortnightly if you prefer",
  "M-Pesa, bank transfer or card",
] as const;

export const PAYMENT_PLAN_COVERS = [
  "Any package on this site — safaris, honeymoons, beach holidays and mountain treks",
  "Tailor-made itineraries and custom quotes",
  "Group seats and private departures",
  "Park fees, lodges and ground arrangements in the quote",
] as const;

export const PAYMENT_PLAN_EXCLUDES = [
  "International flights and airline tickets",
  "Visas, travel insurance and vaccinations",
  "Personal spending, drinks and gratuities",
  "Optional extras added after your plan is confirmed",
] as const;

export const PAYMENT_PLAN_FAQS = [
  {
    q: "Can I use Lipa Mdogo Mdogo on any package?",
    a: "Yes. Every package on our site can be paid in instalments — safaris, honeymoons, beach holidays, mountain treks and tailor-made itineraries alike. If you have a custom trip in mind, send it to us and we will build the plan around it.",
  },
  {
    q: "How does Lipa Mdogo Mdogo work?",
    a: "Pick any package and we confirm the total cost. You pay a 30% deposit to secure the booking, then split the remaining balance into monthly instalments. The last instalment must clear at least 30 days before departure, when we issue your final travel documents.",
  },
  {
    q: "Is there interest or an extra fee?",
    a: "No. Lipa Mdogo Mdogo is 0% interest and there is no arrangement fee. You pay the agreed trip price, split across your instalments. Any bank or mobile-money charges applied by your own provider are outside our control.",
  },
  {
    q: "How far in advance should I start?",
    a: "We recommend starting at least three months before travel so the balance can be spread over three or more payments. Shorter timelines may still be possible depending on the trip and season — ask your consultant and we will confirm what fits.",
  },
  {
    q: "How do I make the payments?",
    a: "Instalments can be paid by M-Pesa, bank transfer or card through our secure Pesapal payment page (https://store.pesapal.com/readysetgotoursandtravel). We send the payment details and a written schedule with your booking confirmation, and we issue a receipt for every payment.",
  },
  {
    q: "Can I pay in Kenyan shillings?",
    a: "Yes. Kenyan residents can pay in KES at the prevailing exchange rate. Your consultant will confirm the KES amount for each instalment so there are no surprises.",
  },
  {
    q: "What happens if I need to cancel?",
    a: "Our standard cancellation terms apply to the amount paid. Cancellation is free up to 30 days before departure, 50% is refundable between 15 and 29 days before departure, and payments are non-refundable under 15 days. We recommend travel insurance that covers cancellation.",
  },
  {
    q: "Does the plan cover flights and visas?",
    a: "Lipa Mdogo Mdogo covers the land arrangements in your safari quote, such as accommodation, park fees, transport and guides. International flights, visas, travel insurance and personal spending are not included in the instalment plan.",
  },
] as const;
