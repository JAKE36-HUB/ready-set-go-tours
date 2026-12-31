import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  MapPin,
  MessageCircle,
  Quote,
  Star,
  Wallet,
} from "lucide-react"

import { LandingQuoteForm } from "@/components/landing/LandingQuoteForm"
import {
  AD_LANDING_PAGES,
  formatLandingPrice,
  getAdLandingPage,
  priceBasisWords,
} from "@/lib/ad-landing-pages"
import { cheapestLandingCard, resolveLandingPackages } from "@/lib/ad-landing-data"
import { COMPANY, PLAN_SAFARI_ROUTE, TESTIMONIALS, whatsappLink } from "@/lib/constants"
import { LOGO_CREDENTIALS } from "@/lib/trustCredentials"
import { cn } from "@/lib/utils"

export const revalidate = 3600
export const dynamicParams = false

interface Props {
  params: Promise<{ slug: string }>
}

export function generateStaticParams(): { slug: string }[] {
  return AD_LANDING_PAGES.map((page) => ({ slug: page.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const page = getAdLandingPage(slug)
  if (!page) return { title: "Offer Not Found" }

  const title = page.metaTitle
  const description = page.metaDescription
  return {
    title,
    description,
    // Paid-search destinations must never compete with the organic package and
    // guide pages in Google; links are still followed for discovery.
    robots: { index: false, follow: true },
    // The root layout sets a site-wide canonical of "/" — point it at this page
    // instead so the landing page never declares the homepage as its canonical.
    alternates: { canonical: `/safari-offers/${slug}` },
    openGraph: {
      title,
      description,
      type: "website",
      images: [{ url: page.heroImage, alt: page.heroImageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [page.heroImage],
    },
  }
}

const HOW_IT_WORKS = [
  {
    title: "Tell us your dates",
    body: "Fill in the 30-second form above or message us on WhatsApp. A travel month is enough to get started.",
  },
  {
    title: "Get a personal plan",
    body: "Within 24 hours a safari consultant sends a tailored itinerary and a written quote with what's included — no obligation.",
  },
  {
    title: "Confirm and go",
    body: "A 30% deposit holds your dates, camps and park arrangements. Spread the balance over 3–12 interest-free months if you like.",
  },
]

export default async function SafariOfferPage({ params }: Props) {
  const { slug } = await params
  const page = getAdLandingPage(slug)
  if (!page) notFound()

  const cards = await resolveLandingPackages(page)
  const cheapest = cheapestLandingCard(cards)
  const testimonial = TESTIMONIALS.find((t) => t.id === page.testimonialId) ?? TESTIMONIALS[0]
  const whatsappUrl = whatsappLink(page.whatsappMessage)

  return (
    <main className="min-h-screen bg-background">
      {/* HERO — ad-matched headline, live from-price, and the quote form above the fold */}
      <section className="relative overflow-hidden bg-[#06101C] text-white">
        <Image
          src={page.heroImage}
          alt={page.heroImageAlt}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#06101C]/92 via-[#06101C]/82 to-[#06101C]/95 lg:bg-gradient-to-r lg:from-[#06101C]/96 lg:via-[#06101C]/85 lg:to-[#06101C]/50" />
        <div className="relative mx-auto grid max-w-7xl gap-4 px-4 pb-8 pt-[calc(4.5rem+0.75rem)] sm:gap-7 sm:px-6 sm:pb-12 sm:pt-[calc(5rem+1.5rem)] lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-12 lg:px-8 lg:pb-16 lg:pt-[calc(5rem+3rem)]">
          <div>
            <div className="mb-2.5 flex items-center gap-2 sm:mb-4 sm:gap-2.5">
              <span className="h-px w-6 shrink-0 bg-[#F8C566] sm:w-8" aria-hidden="true" />
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.13em] text-[#F8D79A] sm:text-[11px] sm:tracking-[0.24em]">
                {page.eyebrow}
              </span>
            </div>

            <h1 className="font-display text-[1.75rem] font-normal leading-[1.06] tracking-[-0.02em] sm:text-4xl lg:text-5xl">
              {page.h1}
              <span className="block text-[#F8D79A]">{page.h1Accent}</span>
            </h1>

            {cheapest && (
              <div className="mt-3 sm:mt-5">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F8D79A] px-3.5 py-1.5 text-sm font-semibold text-[#0B2A4A]">
                    <Wallet className="h-4 w-4" aria-hidden="true" />
                    From {formatLandingPrice(cheapest.price)} {priceBasisWords(cheapest.priceSuffix)}
                  </span>
                  <span className="text-xs text-white/75">{cheapest.duration}</span>
                </div>
                <p className="mt-1.5 text-[11px] text-white/65">
                  Indicative from-price — your written quote confirms the final cost.
                </p>
              </div>
            )}

            <p className="mt-2.5 max-w-xl text-[13px] leading-snug text-white/85 sm:mt-4 sm:text-base sm:leading-relaxed">
              {page.subhead}
            </p>

            <ul className="mt-5 hidden space-y-2 text-sm text-white/85 lg:block">
              {page.bullets.map((bullet) => (
                <li key={bullet} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F8D79A]" aria-hidden="true" />
                  {bullet}
                </li>
              ))}
            </ul>

            <p className="mt-5 hidden items-center gap-2 text-xs text-white/70 lg:flex">
              <MapPin className="h-3.5 w-3.5 text-[#F8D79A]" aria-hidden="true" />
              {COMPANY.description}
            </p>
          </div>

          <div id="quote" className="scroll-mt-24 lg:w-full lg:max-w-md lg:justify-self-end">
            <LandingQuoteForm
              slug={slug}
              pageHeading={page.h1}
              destinationLabel={page.destinationLabel}
              title={page.formTitle}
              subtitle={page.formSubtitle}
              whatsappUrl={whatsappUrl}
            />
          </div>
        </div>
      </section>

      {/* HIGHLIGHTS + independent profile links */}
      <section className="border-b border-border bg-card/70">
        <div className="mx-auto grid max-w-7xl gap-5 px-4 py-5 sm:px-6 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-10 lg:px-8 lg:py-6">
          <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
            {page.bullets.map((bullet) => (
              <li key={bullet} className="flex items-start gap-2 text-sm text-foreground">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                {bullet}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-2 lg:justify-end">
            <span className="mr-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Find us on
            </span>
            {LOGO_CREDENTIALS.map((credential) => (
              <a
                key={credential.id}
                href={credential.url}
                target="_blank"
                rel="noopener noreferrer nofollow"
                aria-label={`${credential.name} — ${credential.label} (opens in a new tab)`}
                className="inline-flex h-11 items-center justify-center rounded-lg bg-white px-2.5 ring-1 ring-black/5 transition hover:ring-primary/30"
              >
                <Image
                  src={credential.logo.src}
                  alt={credential.name}
                  width={credential.logo.width}
                  height={credential.logo.height}
                  className="h-6 w-auto max-w-[104px] object-contain"
                />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* PACKAGES */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-7 max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              {page.packagesEyebrow}
            </span>
            <h2 className="mt-2 font-display text-3xl font-normal leading-tight text-foreground sm:text-4xl">
              {page.packagesHeading}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {page.packagesIntro}
            </p>
          </div>

          <div
            className={cn(
              "grid gap-5 sm:grid-cols-2",
              cards.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"
            )}
          >
            {cards.map((card) => {
              const detailHref = `${card.basePath}/${card.slug}`
              const planHref = `${PLAN_SAFARI_ROUTE}?${
                card.basePath === "/holiday-packages"
                  ? `package=${encodeURIComponent(card.slug)}&`
                  : ""
              }trip=${encodeURIComponent(card.name)}`
              return (
                <article
                  key={card.slug}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition hover:shadow-md"
                >
                  <Link
                    href={detailHref}
                    className="relative block aspect-[4/3] overflow-hidden bg-muted"
                    aria-label={`${card.name} — view itinerary`}
                  >
                    <Image
                      src={card.image}
                      alt={card.name}
                      fill
                      sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {card.duration}
                    </span>
                  </Link>
                  <div className="flex flex-1 flex-col p-4">
                    <p className="text-sm font-semibold text-primary">
                      From {formatLandingPrice(card.price)}{" "}
                      <span className="text-xs font-normal text-muted-foreground">{card.priceSuffix}</span>
                    </p>
                    <h3 className="mt-1 font-display text-lg font-normal leading-snug text-foreground">
                      {card.name}
                    </h3>
                    {card.highlights.length > 0 && (
                      <ul className="mt-2.5 space-y-1 text-xs leading-relaxed text-muted-foreground">
                        {card.highlights.slice(0, 2).map((highlight) => (
                          <li key={highlight} className="flex items-start gap-1.5">
                            <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-primary" aria-hidden="true" />
                            <span className="line-clamp-2">{highlight}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="mt-4 flex flex-wrap items-center gap-2 pt-1">
                      <Link
                        href={detailHref}
                        className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-primary px-3 text-xs font-semibold text-primary-foreground transition hover:bg-primary/90"
                      >
                        View itinerary <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                      <Link
                        href={planHref}
                        className="inline-flex h-9 items-center justify-center rounded-full border border-border px-3 text-xs font-medium text-foreground transition hover:border-primary/40 hover:bg-muted/50"
                      >
                        Plan this trip
                      </Link>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>

          <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
            From-prices are indicative, per person unless marked per couple or per person sharing.
            Final pricing depends on season, park fees, lodges and camp availability and is
            confirmed in your written quote before any payment.
          </p>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="border-y border-border bg-muted/30 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-9 max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              How it works
            </span>
            <h2 className="mt-2 font-display text-3xl font-normal leading-tight text-foreground sm:text-4xl">
              From enquiry to safari in three easy steps
            </h2>
          </div>
          <ol className="grid gap-5 md:grid-cols-3">
            {HOW_IT_WORKS.map((step, index) => (
              <li
                key={step.title}
                className="rounded-2xl border border-border bg-card p-5 shadow-sm"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                  {index + 1}
                </span>
                <h3 className="mt-3 font-display text-xl font-normal text-foreground">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <a
              href="#quote"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-7 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
            >
              Get My Free Quote <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#25D366]/50 bg-[#25D366]/10 px-7 text-sm font-semibold text-foreground transition hover:bg-[#25D366]/20"
            >
              <MessageCircle className="h-4 w-4 text-[#128C4A] dark:text-[#25D366]" aria-hidden="true" />
              WhatsApp an expert
            </a>
          </div>
        </div>
      </section>

      {/* TESTIMONIAL */}
      {testimonial && (
        <section className="py-12 sm:py-16">
          <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              What our travellers say
            </span>
            <figure className="mt-5 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
              <Quote className="mx-auto h-7 w-7 text-primary/30" aria-hidden="true" />
              <div className="mt-3 flex justify-center gap-0.5" aria-label={`${testimonial.rating} out of 5 stars`}>
                {Array.from({ length: Math.min(5, Math.max(0, testimonial.rating)) }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-[#F5A623] text-[#F5A623]" aria-hidden="true" />
                ))}
              </div>
              <blockquote className="mt-4 text-base leading-relaxed text-foreground sm:text-lg">
                &ldquo;{testimonial.text}&rdquo;
              </blockquote>
              <figcaption className="mt-4 text-sm font-medium text-foreground">
                {testimonial.name}
                <span className="block text-xs font-normal text-muted-foreground">
                  {testimonial.location} · {testimonial.date}
                </span>
              </figcaption>
            </figure>
          </div>
        </section>
      )}

      {/* FAQ */}
      <section className="pb-12 sm:pb-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-center font-display text-3xl font-normal leading-tight text-foreground sm:text-4xl">
            Questions travellers ask
          </h2>
          <div className="mt-6 border-t border-border">
            {page.faqs.map((faq) => (
              <details key={faq.q} className="group border-b border-border py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-semibold text-foreground sm:text-base [&::-webkit-details-marker]:hidden">
                  {faq.q}
                  <ChevronDown
                    className="h-4 w-4 shrink-0 text-muted-foreground transition group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative overflow-hidden bg-[#0B2A4A] py-12 text-white sm:py-16">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(248,197,102,0.18),transparent_45%)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h2 className="font-display text-3xl font-normal leading-tight sm:text-4xl">
            Ready to plan your {page.destinationLabel}?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
            Tell us your dates and we&apos;ll send a free, tailored itinerary with a realistic price
            within 24 hours.
          </p>
          <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <a
              href="#quote"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#F8D79A] px-7 text-sm font-semibold text-[#0B2A4A] transition hover:bg-[#FFB627]"
            >
              Get My Free Quote <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white/10 px-7 text-sm font-semibold text-white ring-1 ring-white/25 backdrop-blur transition hover:bg-white/20"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp an expert
            </a>
          </div>
          <p className="mt-5 text-xs text-white/65">
            Prefer email?{" "}
            <a
              href={`mailto:${COMPANY.email}`}
              className="font-medium text-[#F8D79A] underline-offset-2 hover:underline"
            >
              {COMPANY.email}
            </a>
          </p>
        </div>
      </section>

    </main>
  )
}
