import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PAYMENT_POLICY, PLAN_SAFARI_ROUTE, whatsappPackageLink } from "@/lib/constants";
import { getSupabase } from "@/lib/supabase";
import { buildMetaDescription, tourMetaTitle } from "@/lib/seo";
import { TourPackageJsonLd, BreadcrumbJsonLd, FaqJsonLd } from "@/components/JsonLd";
import { ArticleContent } from "@/components/ArticleContent";
import { getPackageContent } from "@/lib/package-content";
import {
  Clock, ArrowLeft, BadgeDollarSign,
  Hotel, Utensils, Car, Compass, MessageCircle, ArrowRight, CalendarHeart, Wallet, Sparkles,
  MapPin, ShieldCheck, BadgePercent,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import AnimatedSection from "@/components/AnimatedSection";
import { PaymentPolicy } from "@/components/PaymentPolicy";
import { OptionalActivitiesCard, PackageNotesCard } from "@/components/ItineraryTimeline";
import ItineraryAccordion from "@/components/ItineraryAccordion";
import PackageSectionNav from "@/components/PackageSectionNav";
import PackageStickyCTA from "@/components/PackageStickyCTA";
import PackageGallery from "@/components/PackageGallery";
import { CollapsibleCheckList, CollapsibleHighlights } from "@/components/PackageDetailsSections";
import SimilarPackages, { type SimilarPackage } from "@/components/SimilarPackages";
function splitPackageNotes(notes: string | null | undefined): { ratesLines: string[]; otherNotes: string | null } {
  if (!notes) return { ratesLines: [], otherNotes: null };
  const noteSections = notes.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
  const ratesSection = noteSections.find((s) => /^rates\b/i.test(s));
  const otherNotes = noteSections.filter((s) => s !== ratesSection).join("\n\n");
  const ratesLines = ratesSection
    ? ratesSection.split("\n").map((l) => l.trim()).filter(Boolean).slice(1)
    : [];
  return { ratesLines, otherNotes: otherNotes || null };
}
import { parseSeasonPricing, stripSeasonRates } from "@/lib/season-pricing";
import { inferPackageCountry } from "@/lib/package-country";
import { displayPackageName } from "@/lib/package-name";
import { displayPackageImage } from "@/lib/package-image";
import { isPackageHidden } from "@/lib/hidden-packages";
import { SeasonPricePanel } from "@/components/SeasonPricing";

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  try {
    const { data } = await getSupabase().from("tour_packages").select("slug");
    return (data ?? [])
      .filter((row) => !isPackageHidden(row.slug))
      .map((row) => ({ slug: row.slug }));
  } catch {
    return [];
  }
}

interface Props {
  params: Promise<{ slug: string }>;
}

async function getPackage(slug: string) {
  try {
    const { data } = await getSupabase()
      .from("tour_packages")
      .select("*")
      .eq("slug", slug)
      .single();
    if (data) {
      if (isPackageHidden(data.slug)) return null;
      return {
        ...data,
        name: displayPackageName(data.slug, data.name),
        image: displayPackageImage(data.slug, data.image),
        priceKES: data.price_kes ?? null,
      };
    }
  } catch {}
  return null;
}

const TYPE_LABEL: Record<string, string> = {
  safari: "Safari",
  group: "Group Safari",
  mountain: "Mountain Trek",
  beach: "Beach Holiday",
  cultural: "Cultural Tour",
};

function typeLabelFor(type: string): string {
  const t = type.toLowerCase();
  return TYPE_LABEL[t === "luxury" ? "safari" : t] || "Safari";
}

function normalizedCategory(type: string): string {
  const value = (type || "").toLowerCase().trim();
  return value === "luxury" ? "safari" : value;
}

function durationDays(duration: string | null | undefined): number {
  const match = (duration || "").match(/(\d+)/);
  return match ? Number(match[1]) : 0;
}

/**
 * Collect all real image URLs attached to a package row. The base schema only
 * stores one `image`, but these optional shapes let richer records render a
 * gallery automatically without another migration.
 */
function extractGalleryImages(pkg: Record<string, unknown>): string[] {
  const rawSources: unknown[] = [pkg.image];

  for (const key of ["images", "gallery", "image_urls", "gallery_images"]) {
    const value = pkg[key];
    if (Array.isArray(value)) {
      rawSources.push(...value);
    } else if (typeof value === "string" && value.trim()) {
      const text = value.trim();
      try {
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed)) rawSources.push(...parsed);
        else if (typeof parsed === "string") rawSources.push(parsed);
      } catch {
        rawSources.push(...text.split(/[\n,]/).map((part) => part.trim()));
      }
    }
  }

  const urls: string[] = [];
  for (const source of rawSources) {
    if (typeof source === "string" && source.trim()) {
      urls.push(source.trim());
    } else if (source && typeof source === "object") {
      const record = source as Record<string, unknown>;
      const candidate = record.url ?? record.src ?? record.image;
      if (typeof candidate === "string" && candidate.trim()) urls.push(candidate.trim());
    }
  }

  return Array.from(new Set(urls));
}

/**
 * Related trips are scored instead of limited to the exact same `type`:
 * same category + same country rank first, with duration and price proximity
 * breaking ties, then the next closest trips fill the remaining slots.
 */
async function getSimilarPackages(pkg: {
  slug: string;
  type: string;
  name: string;
  description: string;
  price: number;
  duration: string;
}): Promise<SimilarPackage[]> {
  const country = inferPackageCountry(pkg);
  const category = normalizedCategory(pkg.type);
  const currentDays = durationDays(pkg.duration);
  const currentPrice = Number(pkg.price) || 0;

  try {
    const { data } = await getSupabase()
      .from("tour_packages")
      .select("name, slug, image, price, duration, description, notes, type")
      .neq("slug", pkg.slug)
      .limit(80);
    type Row = SimilarPackage & { name: string; slug: string; description: string; type: string };
    const rows = ((data ?? []) as Row[]).filter((row) => !isPackageHidden(row.slug));

    const scored = rows.map((rawRow) => {
      const row = { ...rawRow, name: displayPackageName(rawRow.slug, rawRow.name) };
      const rowCountry = inferPackageCountry(row);
      const rowCategory = normalizedCategory(row.type);
      let score = 0;
      if (rowCategory === category) score += 4;
      if (rowCountry === country) score += 3;
      if (rowCategory === category && rowCountry === country) score += 2;
      if (row.type === pkg.type) score += 1;

      const dayDifference = Math.abs(durationDays(row.duration) - currentDays);
      const priceDifference = Math.abs((Number(row.price) || 0) - currentPrice);
      return { row, score, dayDifference, priceDifference, country: rowCountry };
    });

    scored.sort(
      (a, b) =>
        b.score - a.score ||
        a.dayDifference - b.dayDifference ||
        a.priceDifference - b.priceDifference ||
        a.row.name.localeCompare(b.row.name)
    );

    return scored.slice(0, 3).map(({ row, country: rowCountry }) => ({
      name: row.name,
      slug: row.slug,
      image: displayPackageImage(row.slug, row.image),
      price: row.price,
      duration: row.duration,
      description: row.description,
      notes: row.notes ?? null,
      type: row.type,
      country: rowCountry,
    }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const pkg = await getPackage(slug);
  if (!pkg) return { title: "Package Not Found" };

  const override = getPackageContent(pkg.slug);
  const title = override?.metaTitle ?? tourMetaTitle(pkg.slug, pkg.name, pkg.price);
  const description = override?.metaDescription ?? buildMetaDescription(pkg.description);

  return {
    title,
    description,
    alternates: { canonical: `/holiday-packages/${pkg.slug}` },
    openGraph: {
      title,
      description,
      url: `/holiday-packages/${pkg.slug}`,
      type: "article",
      images: [{ url: pkg.image, width: 1200, height: 630, alt: pkg.name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [pkg.image],
    },
  };
}

export default async function HolidayPackagePage({ params }: Props) {
  const { slug } = await params;
  const pkg = await getPackage(slug);
  if (!pkg) notFound();

  const content = getPackageContent(pkg.slug);
  const typeLabel = typeLabelFor(pkg.type);
  const noun = pkg.type === "beach" ? "Holiday" : "Safari";
  const { ratesLines, otherNotes } = splitPackageNotes(pkg.notes);
  const seasonPricing = parseSeasonPricing({ notes: pkg.notes, description: pkg.description, price: pkg.price });
  const similar = await getSimilarPackages(pkg);
  const galleryImages = extractGalleryImages(pkg as unknown as Record<string, unknown>);
  const packageCountry = inferPackageCountry(pkg);
  const numericPrice = Number(pkg.price);
  const fromPrice = seasonPricing?.fromPrice ?? (Number.isFinite(numericPrice) && numericPrice > 0 ? numericPrice : null);
  const planHref = `${PLAN_SAFARI_ROUTE}?package=${encodeURIComponent(pkg.slug)}&trip=${encodeURIComponent(pkg.name)}`;
  const freeCancellation = PAYMENT_POLICY.freeCancellation.charAt(0).toUpperCase() + PAYMENT_POLICY.freeCancellation.slice(1);

  return (
    <>
    <main className="min-h-screen">
      <TourPackageJsonLd
        name={pkg.name}
        description={stripSeasonRates(pkg.description) || pkg.description}
        image={pkg.image}
        images={galleryImages}
        url={`/holiday-packages/${pkg.slug}`}
        price={fromPrice}
        duration={pkg.duration}
        sku={pkg.slug}
        category={typeLabel}
        country={packageCountry}
        accommodation={pkg.accommodation}
        meals={pkg.meals}
        transport={pkg.transport}
      />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", item: "/" },
          { name: "Holiday Packages", item: "/holiday-packages" },
          { name: pkg.name, item: `/holiday-packages/${pkg.slug}` },
        ]}
      />
      <FaqJsonLd faqs={content?.faqs ?? []} />

      {/* Hero */}
      <section className="relative h-[62vh] min-h-[460px] flex items-end overflow-hidden">
        <PackageGallery images={galleryImages} alt={pkg.name} priority />
        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 pb-10 md:pb-12">
          <AnimatedSection direction="none">
            <Link
              href="/holiday-packages"
              prefetch={false}
              className="inline-flex items-center gap-2 text-sm text-white/75 hover:text-white transition-colors mb-6"
            >
              <ArrowLeft className="size-4" /> Back to all safaris
            </Link>
            <div className="flex flex-wrap gap-2 mb-4">
              <Badge className="bg-[#F8D79A] text-[#0B2A4A] border-0 font-semibold">{typeLabel}</Badge>
              <Badge className="bg-white/15 text-white border-white/20 backdrop-blur">{pkg.duration}</Badge>
              <Badge className="bg-white/15 text-white border-white/20 backdrop-blur">{packageCountry}</Badge>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-normal text-white mb-4 max-w-4xl">
              {pkg.name}
            </h1>
            <p className="max-w-2xl text-white/85 text-base sm:text-lg leading-relaxed mb-6">
              {stripSeasonRates(pkg.description).slice(0, 180)}{stripSeasonRates(pkg.description).length > 180 ? "..." : ""}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href={planHref}
                prefetch={false}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#F8D79A] px-6 text-sm font-semibold text-[#0B2A4A] transition hover:bg-[#FFB627]"
              >
                Plan this {noun.toLowerCase()} <ArrowRight className="size-4" />
              </Link>
              <a
                href={whatsappPackageLink(pkg.name)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white/10 px-6 text-sm font-medium text-white ring-1 ring-white/25 backdrop-blur transition hover:bg-white/20"
              >
                <MessageCircle className="size-4" />
                Ask on WhatsApp
              </a>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* Friendly quick summary */}
      <section className="border-b border-border bg-card/70">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl bg-background border border-border p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-foreground mb-1"><Clock className="size-4 text-primary" /> Trip length</div>
              <p className="text-sm text-muted-foreground">{pkg.duration}</p>
            </div>
            <div className="rounded-2xl bg-background border border-border p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-foreground mb-1"><Hotel className="size-4 text-primary" /> Where you stay</div>
              <p className="text-sm text-muted-foreground line-clamp-2">{pkg.accommodation}</p>
            </div>
            <div className="rounded-2xl bg-background border border-border p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-foreground mb-1"><Wallet className="size-4 text-primary" /> Price</div>
              <p className="text-sm text-muted-foreground">Tailored quote — based on your dates and travel style</p>
            </div>
            <div className="rounded-2xl bg-background border border-border p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-foreground mb-1"><CalendarHeart className="size-4 text-primary" /> Good to know</div>
              <p className="text-sm text-muted-foreground">This trip can be customized to suit you.</p>
            </div>
          </div>

          {/* Trust badges */}
          <div className="mt-5 flex flex-wrap items-center gap-2.5" aria-label="Why book with Ready Set Go Safaris">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-2 text-xs font-medium text-muted-foreground">
              <MapPin className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
              Nairobi-based local team
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-2 text-xs font-medium text-muted-foreground">
              <Clock className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
              Personal reply within 24 hours
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-2 text-xs font-medium text-muted-foreground">
              <ShieldCheck className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
              {freeCancellation}
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-2 text-xs font-medium text-muted-foreground">
              <BadgePercent className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
              0% interest payment plans available
            </span>
          </div>
        </div>
      </section>

      <PackageSectionNav
        items={[
          { id: "overview", label: "Overview" },
          { id: "highlights", label: "Highlights" },
          { id: "itinerary", label: "Day by Day" },
          ...(content?.blocks?.length ? [{ id: "guide", label: "Tips & FAQs" }] : []),
          { id: "inclusions", label: "What's Included" },
        ]}
      />

      {/* Main content */}
      <section className="py-12 sm:py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-3 gap-12">
            {/* Left: details */}
            <div className="lg:col-span-2 space-y-12">
              <div id="overview" className="scroll-mt-28">
                <AnimatedSection>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary mb-3">About this trip</p>
                  <h2 className="font-display text-2xl sm:text-3xl font-medium text-foreground mb-4">What this {noun.toLowerCase()} is like</h2>
                  <p className="text-muted-foreground leading-relaxed text-base sm:text-lg">{stripSeasonRates(pkg.description)}</p>
                  {content?.overview?.map((paragraph) => (
                    <p key={paragraph.slice(0, 48)} className="mt-4 text-muted-foreground leading-relaxed text-base sm:text-lg">
                      {paragraph}
                    </p>
                  ))}
                  <div className="mt-6 rounded-2xl border border-primary/15 bg-primary/[0.04] p-5">
                    <div className="flex items-start gap-3">
                      <Sparkles className="size-5 text-primary shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-foreground">Want to make it your own?</p>
                        <p className="text-sm text-muted-foreground mt-1">You can adjust the pace, accommodation level, number of days, and activities. Just tell us what you have in mind.</p>
                      </div>
                    </div>
                  </div>
                  {seasonPricing ? (
                    <SeasonPricePanel pricing={seasonPricing} className="mt-6" />
                  ) : ratesLines.length > 0 ? (
                    <div className="mt-6 rounded-2xl border-2 border-primary/30 bg-primary/5 p-6 shadow-sm">
                      <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-foreground mb-2">
                        <BadgeDollarSign className="size-5 text-primary shrink-0" />
                        Rates &amp; seasons
                      </h3>
                      {ratesLines.map((line, i) => (
                        <p key={i} className="text-sm text-foreground/90 leading-relaxed mb-1 last:mb-0">
                          {line}
                        </p>
                      ))}
                    </div>
                  ) : null}
                </AnimatedSection>
              </div>

              <div id="highlights" className="scroll-mt-28">
                <AnimatedSection>
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-primary mb-3">
                    <Sparkles className="size-3.5 text-accent" />
                    Why people love it
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-medium text-foreground mb-4">Trip highlights</h2>
                  <CollapsibleHighlights highlights={pkg.highlights} />
                </AnimatedSection>
              </div>

              <div id="activities" className="scroll-mt-28">
                <AnimatedSection>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary mb-3">What you&apos;ll do</p>
                  <h2 className="font-display text-2xl sm:text-3xl font-medium text-foreground mb-4">Activities</h2>
                  <div className="flex flex-wrap gap-2">
                    {pkg.activities.map((a: string) => (
                      <span
                        key={a}
                        className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/[0.06] px-4 py-2 text-sm font-medium text-foreground transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/45 hover:bg-primary/10"
                      >
                        <Compass className="size-4 text-primary shrink-0" />
                        {a}
                      </span>
                    ))}
                  </div>
                </AnimatedSection>
              </div>

              <div id="itinerary" className="scroll-mt-28">
                <ItineraryAccordion itinerary={pkg.itinerary} />
              </div>

              {content?.blocks?.length ? (
                <div id="guide" className="scroll-mt-28">
                  <AnimatedSection>
                    <ArticleContent blocks={content.blocks} faqs={content.faqs} showCta={false} />
                  </AnimatedSection>
                </div>
              ) : null}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <AnimatedSection>
                <div className="rounded-2xl bg-card ring-1 ring-foreground/10 p-6 space-y-5">
                  <h3 className="font-semibold text-foreground">Trip at a glance</h3>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <Clock className="size-5 text-primary shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-foreground">Duration</p>
                        <p className="text-sm text-muted-foreground">{pkg.duration}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Hotel className="size-5 text-primary shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-foreground">Accommodation</p>
                        <p className="text-sm text-muted-foreground">{pkg.accommodation}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Utensils className="size-5 text-primary shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-foreground">Meals</p>
                        <p className="text-sm text-muted-foreground">{pkg.meals}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Car className="size-5 text-primary shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-foreground">Transport</p>
                        <p className="text-sm text-muted-foreground">{pkg.transport}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </AnimatedSection>

              <div id="inclusions" className="scroll-mt-28">
                <AnimatedSection>
                  <div className="rounded-2xl bg-card ring-1 ring-foreground/10 p-6">
                    <h3 className="font-semibold text-foreground mb-1">What&apos;s included</h3>
                    <p className="text-xs text-muted-foreground mb-4">So you know exactly what to expect.</p>
                    <CollapsibleCheckList items={pkg.included} variant="included" initialCount={5} />
                  </div>
                </AnimatedSection>
              </div>

              <AnimatedSection>
                <div className="rounded-2xl bg-card ring-1 ring-foreground/10 p-6">
                  <h3 className="font-semibold text-foreground mb-1">Not included</h3>
                  <p className="text-xs text-muted-foreground mb-4">Usually arranged separately.</p>
                  <CollapsibleCheckList items={pkg.excluded} variant="excluded" initialCount={4} />
                </div>
              </AnimatedSection>

              <OptionalActivitiesCard activities={pkg.optionalActivities} />

              <PackageNotesCard notes={otherNotes} />

              <PaymentPolicy />

              <AnimatedSection>
                <div className="rounded-[1.75rem] p-8 text-center gradient-primary text-white shadow-premium">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/70 mb-2">Free planning help</p>
                  <h3 className="mb-2 font-display text-xl font-normal">Like this {noun.toLowerCase()}?</h3>
                  <p className="mb-6 text-sm text-white/80">
                    Send us your dates and we&apos;ll help you plan it, tailor it to your budget, and answer any questions. No pressure.
                  </p>
                  <div className="space-y-3">
                    <Link
                      href={planHref}
                      prefetch={false}
                      className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#F8D79A] font-semibold text-[#0B2A4A] transition-all hover:bg-[#FFB627]"
                    >
                      Plan My {noun} <ArrowRight className="size-4" />
                    </Link>
                    <a
                      href={whatsappPackageLink(pkg.name)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-white/10 text-sm font-medium text-white ring-1 ring-white/25 transition-all hover:bg-white/20"
                    >
                      <MessageCircle className="size-4" />
                      Chat with us on WhatsApp
                    </a>
                  </div>
                  <p className="mt-4 text-xs text-white/60">We usually reply quickly during business hours.</p>
                </div>
              </AnimatedSection>
            </div>
          </div>
        </div>
      </section>

      <SimilarPackages
        packages={similar}
        title={pkg.type === "beach" ? "More beach holidays you may like" : "More safaris you may like"}
      />
    </main>

    <PackageStickyCTA
      name={pkg.name}
      slug={pkg.slug}
      noun={noun}
    />
    </>
  );
}
