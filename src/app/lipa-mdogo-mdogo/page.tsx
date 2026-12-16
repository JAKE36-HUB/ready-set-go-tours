import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  Check,
  CreditCard,
  MessageCircle,
  ShieldCheck,
  Wallet,
  X,
} from "lucide-react";

import { BreadcrumbJsonLd, FaqJsonLd } from "@/components/JsonLd";
import { PaymentPlanCalculator } from "@/components/payment/PaymentPlanCalculator";
import { Reveal } from "@/components/Reveal";
import { PESAPAL_PAYMENT_URL, PLAN_SAFARI_ROUTE, whatsappLink } from "@/lib/constants";
import {
  PAYMENT_PLAN_BENEFITS,
  PAYMENT_PLAN_COVERS,
  PAYMENT_PLAN_EXCLUDES,
  PAYMENT_PLAN_FAQS,
  PAYMENT_PLAN_MONTHS,
  PAYMENT_PLAN_PATH,
  PAYMENT_PLAN_STEPS,
} from "@/lib/payment-plans";

export const metadata: Metadata = {
  title: "Lipa Mdogo Mdogo Safari Payment Plan | Pay in Instalments",
  description:
    "Book any safari, honeymoon or holiday package with Lipa Mdogo Mdogo. Pay a 30% deposit, then spread the balance in 3 to 12 monthly instalments at 0% interest.",
  alternates: {
    canonical: PAYMENT_PLAN_PATH,
  },
  openGraph: {
    title: "Lipa Mdogo Mdogo Safari Payment Plan | Ready Set Go Safaris",
    description:
      "Pay for your safari little by little. 30% deposit, 3–12 monthly instalments, 0% interest.",
    url: `https://www.readysetgosafaris.com${PAYMENT_PLAN_PATH}`,
    type: "website",
  },
};

const WHATSAPP_MESSAGE =
  "Hello Ready Set Go Safaris, I'd like to book a safari using the Lipa Mdogo Mdogo instalment plan. Please share the options.";

export default function LipaMdogoMdogoPage() {
  const whatsappUrl = whatsappLink(WHATSAPP_MESSAGE);

  return (
    <main className="min-h-screen bg-background">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", item: "/" },
          { name: "Lipa Mdogo Mdogo", item: PAYMENT_PLAN_PATH },
        ]}
      />
      <FaqJsonLd faqs={PAYMENT_PLAN_FAQS.map((faq) => ({ q: faq.q, a: faq.a }))} />

      <section className="relative overflow-hidden border-b border-border bg-[#06101C] px-6 py-20 text-white sm:py-28">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-20 top-0 h-72 w-72 rounded-full bg-primary/30 blur-3xl" />
          <div className="absolute right-0 top-10 h-80 w-80 rounded-full bg-accent/15 blur-3xl" />
          <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-[#0F5132]/20 blur-3xl" />
        </div>
        <div className="relative mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div>
            <p className="eyebrow text-[#F7CE84]">Lipa Mdogo Mdogo</p>
            <h1 className="mt-4 max-w-3xl font-display text-4xl font-normal leading-tight text-white sm:text-5xl lg:text-6xl">
              Pay for your safari{" "}
              <span className="italic text-[#F7CE84]">little by little.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/72 sm:text-lg">
              Every package on our site is eligible — safaris, honeymoons, beach holidays and
              mountain treks. Lock in the trip you want now with a 30% deposit, then spread the
              balance in easy monthly instalments. No interest, no pressure — just a clear plan that
              gets you to the bush.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href={PLAN_SAFARI_ROUTE}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#F8D79A] px-7 text-sm font-semibold text-[#0B2A4A] transition-colors hover:bg-[#FFB627]"
              >
                Plan My Safari <ArrowRight className="size-4" />
              </Link>
              <a
                href={PESAPAL_PAYMENT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#F8D79A]/40 bg-[#F8D79A]/10 px-7 text-sm font-semibold text-white transition-colors hover:bg-[#F8D79A]/20"
              >
                <CreditCard className="size-4" />
                Pay with Pesapal
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-7 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                <MessageCircle className="size-4" />
                Ask on WhatsApp
              </a>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/65">
              <span className="inline-flex items-center gap-2">
                <BadgeCheck className="size-4 text-[#F7CE84]" />
                0% interest
              </span>
              <span className="inline-flex items-center gap-2">
                <BadgeCheck className="size-4 text-[#F7CE84]" />
                Any package eligible
              </span>
              <span className="inline-flex items-center gap-2">
                <BadgeCheck className="size-4 text-[#F7CE84]" />
                30% deposit
              </span>
              <span className="inline-flex items-center gap-2">
                <BadgeCheck className="size-4 text-[#F7CE84]" />
                {PAYMENT_PLAN_MONTHS[0]}–{PAYMENT_PLAN_MONTHS[PAYMENT_PLAN_MONTHS.length - 1]} monthly instalments
              </span>
              <span className="inline-flex items-center gap-2">
                <BadgeCheck className="size-4 text-[#F7CE84]" />
                M-Pesa, bank or card
              </span>
            </div>
          </div>

          <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-6 backdrop-blur sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F7CE84]">
              At a glance
            </p>
            <dl className="mt-6 space-y-4">
              <div className="flex items-start gap-4 border-b border-white/10 pb-4">
                <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#F7CE84]">
                  <Wallet className="size-5" />
                </span>
                <div>
                  <dt className="font-medium text-white">Pay a 30% deposit</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-white/65">
                    Confirms your booking and secures your camps, lodges and park arrangements.
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-4 border-b border-white/10 pb-4">
                <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#F7CE84]">
                  <CreditCard className="size-5" />
                </span>
                <div>
                  <dt className="font-medium text-white">Spread the rest</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-white/65">
                    Split the balance into 3 to 12 monthly instalments, timed around your payday.
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#F7CE84]">
                  <CalendarClock className="size-5" />
                </span>
                <div>
                  <dt className="font-medium text-white">Travel when it&apos;s paid</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-white/65">
                    The final instalment is due 30 days before departure. Then we send your
                    confirmed travel documents.
                  </dd>
                </div>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl">
          <Reveal>
            <div className="max-w-2xl">
              <p className="eyebrow">How it works</p>
              <h2 className="mt-4 font-display text-3xl font-normal text-foreground sm:text-4xl">
                Four simple steps to your safari
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                We keep the plan clear and in writing, so you always know what has been paid and
                what is left.
              </p>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {PAYMENT_PLAN_STEPS.map((step, index) => (
              <Reveal key={step.title} delay={index * 60} className="h-full">
                <div className="flex h-full flex-col rounded-[1.5rem] border border-border bg-card p-6 shadow-card">
                  <span className="inline-flex size-9 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                    {index + 1}
                  </span>
                  <h3 className="mt-4 font-semibold text-foreground">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-muted/40 px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl">
          <Reveal>
            <div className="max-w-2xl">
              <p className="eyebrow">Plan calculator</p>
              <h2 className="mt-4 font-display text-3xl font-normal text-foreground sm:text-4xl">
                See what your instalments could look like
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                Pick a budget and a payment period. This is a guide — your consultant will confirm
                the exact schedule for your dates and itinerary.
              </p>
            </div>
          </Reveal>
          <div className="mt-10">
            <PaymentPlanCalculator />
          </div>
        </div>
      </section>

      <section className="px-6 py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-3">
          <Reveal className="h-full">
            <div className="h-full rounded-[1.75rem] border border-border bg-card p-7 shadow-card">
              <h2 className="font-display text-2xl font-normal text-foreground">Why travellers use it</h2>
              <ul className="mt-6 space-y-4">
                {PAYMENT_PLAN_BENEFITS.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-3 text-sm text-muted-foreground">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <Check className="size-3" />
                    </span>
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal className="h-full" delay={60}>
            <div className="h-full rounded-[1.75rem] border border-border bg-card p-7 shadow-card">
              <h2 className="font-display text-2xl font-normal text-foreground">What the plan covers</h2>
              <ul className="mt-6 space-y-4">
                {PAYMENT_PLAN_COVERS.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-muted-foreground">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-[#0F5132]/10 text-[#0F5132]">
                      <Check className="size-3" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal className="h-full" delay={120}>
            <div className="h-full rounded-[1.75rem] border border-border bg-card p-7 shadow-card">
              <h2 className="font-display text-2xl font-normal text-foreground">Not covered by instalments</h2>
              <ul className="mt-6 space-y-4">
                {PAYMENT_PLAN_EXCLUDES.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-muted-foreground">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <X className="size-3" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="payment-plan-faq" className="border-t border-border bg-muted/40 px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl">
          <Reveal>
            <p className="eyebrow">Common questions</p>
            <h2 className="mt-4 font-display text-3xl font-normal text-foreground sm:text-4xl">
              Lipa Mdogo Mdogo questions, answered
            </h2>
          </Reveal>
          <div className="mt-8 space-y-3">
            {PAYMENT_PLAN_FAQS.map((faq) => (
              <details
                key={faq.q}
                className="group rounded-2xl border border-border bg-card p-5 shadow-sm"
              >
                <summary className="cursor-pointer list-none pr-6 text-sm font-medium text-foreground marker:content-none">
                  {faq.q}
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-5xl rounded-[2rem] gradient-primary px-6 py-12 text-center text-white shadow-premium sm:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#F7CE84]">
            Ready when you are
          </p>
          <h2 className="mt-4 font-display text-3xl font-normal sm:text-4xl">
            Start planning now, pay at your pace
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
            Tell us which package you want and when you&apos;d like to travel — any trip on the site
            qualifies. We&apos;ll send a quote with a clear Lipa Mdogo Mdogo schedule.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href={PLAN_SAFARI_ROUTE}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#F8D79A] px-7 text-sm font-semibold text-[#0B2A4A] transition-colors hover:bg-[#FFB627]"
            >
              Plan My Safari <ArrowRight className="size-4" />
            </Link>
            <a
              href={PESAPAL_PAYMENT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-7 text-sm font-semibold text-primary transition-colors hover:bg-white/90"
            >
              <CreditCard className="size-4" />
              Pay with Pesapal
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-7 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              <MessageCircle className="size-4" />
              WhatsApp Us
            </a>
          </div>
          <p className="mt-6 inline-flex items-center gap-2 text-xs text-white/55">
            <ShieldCheck className="size-4" />
            Your plan is confirmed in writing before you pay. Pesapal payments are processed on our secure store.
          </p>
        </div>
      </section>
    </main>
  );
}
