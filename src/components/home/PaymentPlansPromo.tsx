import Link from "next/link";
import { ArrowRight, BadgePercent, CalendarClock, Check, CreditCard, Wallet } from "lucide-react";

import { Reveal } from "@/components/Reveal";
import { PAYMENT_PLAN_PATH } from "@/lib/payment-plans";
import { PESAPAL_PAYMENT_URL, whatsappLink } from "@/lib/constants";

const BENEFITS = [
  "Works on any package on our site",
  "30% deposit confirms your booking",
  "3 to 12 monthly instalments",
  "0% interest, no arrangement fee",
  "M-Pesa, bank transfer or card",
];

// Illustrative figures for the 9-day Kenya luxury safari ($3,950 pp).
const EXAMPLE_PRICE = 3_950;
const EXAMPLE_DEPOSIT = Math.round(EXAMPLE_PRICE * 0.3);
const EXAMPLE_MONTHLY = Math.ceil((EXAMPLE_PRICE - EXAMPLE_DEPOSIT) / 6);

export function PaymentPlansPromo() {
  const whatsappUrl = whatsappLink(
    "Hello Ready Set Go Safaris, I'd like to know more about paying for my safari in instalments with Lipa Mdogo Mdogo."
  );

  return (
    <section className="relative overflow-hidden bg-muted/50 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <Reveal>
            <span className="eyebrow">Lipa Mdogo Mdogo</span>
            <h2 className="mb-5 mt-4 font-display text-3xl font-normal leading-tight text-foreground sm:text-4xl lg:text-5xl">
              Pay for your safari{" "}
              <span className="italic text-accent">little by little.</span>
            </h2>
            <p className="mb-6 max-w-xl text-base leading-relaxed text-muted-foreground">
              You don&apos;t have to pay for the whole trip at once. Every package on our site is
              eligible — safaris, honeymoons, beach holidays and treks. Secure your dates with a 30%
              deposit, then spread the balance over easy monthly instalments, with no interest and no
              hidden fees.
            </p>
            <ul className="mb-8 grid gap-3 sm:grid-cols-2">
              {BENEFITS.map((benefit) => (
                <li key={benefit} className="flex items-start gap-2.5 text-sm text-foreground">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Check className="size-3" />
                  </span>
                  {benefit}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-4">
              <Link
                href={PAYMENT_PLAN_PATH}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-7 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Explore payment plans <ArrowRight className="size-4" />
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center rounded-full border border-border bg-card px-7 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                Ask on WhatsApp
              </a>
              <a
                href={PESAPAL_PAYMENT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-border bg-card px-7 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                <CreditCard className="size-4" />
                Pay with Pesapal
              </a>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <div className="relative mx-auto max-w-md">
              <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-accent/25 via-transparent to-primary/10 blur-2xl" />
              <div className="relative rounded-[1.75rem] border border-border bg-card p-6 shadow-card-hover sm:p-7">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    Illustrative plan
                  </p>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-semibold text-primary">
                    <BadgePercent className="size-3.5" />
                    0% interest
                  </span>
                </div>

                <h3 className="mt-4 font-display text-2xl font-normal leading-snug text-foreground">
                  9 Days Mt Kenya Hiking, Massage &amp; Bush Safari
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  From ${EXAMPLE_PRICE.toLocaleString()} per person
                </p>

                <dl className="mt-6 space-y-3 border-y border-border py-5 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="flex items-center gap-2 text-muted-foreground">
                      <Wallet className="size-4 text-accent" />
                      Deposit (30%)
                    </dt>
                    <dd className="font-semibold text-foreground">
                      ${EXAMPLE_DEPOSIT.toLocaleString()}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="flex items-center gap-2 text-muted-foreground">
                      <CalendarClock className="size-4 text-accent" />
                      Over 6 months
                    </dt>
                    <dd className="font-semibold text-foreground">
                      ${EXAMPLE_MONTHLY.toLocaleString()}/month
                    </dd>
                  </div>
                </dl>

                <div className="mt-5">
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div className="h-full w-[30%] rounded-full bg-accent" />
                  </div>
                  <div className="mt-2 flex justify-between text-[11px] text-muted-foreground">
                    <span>30% deposit</span>
                    <span>70% in instalments</span>
                  </div>
                </div>

                <Link
                  href={PAYMENT_PLAN_PATH}
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                >
                  See how the plan works <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
