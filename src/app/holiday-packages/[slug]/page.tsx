import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { COMPANY, PLAN_SAFARI_ROUTE, whatsappPackageLink } from "@/lib/constants";
import { getSupabase } from "@/lib/supabase";
import { buildMetaDescription, tourMetaTitle } from "@/lib/seo";
import { TourPackageJsonLd, BreadcrumbJsonLd } from "@/components/JsonLd";
import {
  Clock, Check, X, ArrowLeft, BadgeDollarSign,
  Hotel, Utensils, Car, Compass, MessageCircle, ArrowRight, CalendarHeart, Wallet, Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import AnimatedSection from "@/components/AnimatedSection";
import { PaymentPolicy } from "@/components/PaymentPolicy";
import { OptionalActivitiesCard, PackageNotesCard } from "@/components/ItineraryTimeline";
import ItineraryAccordion from "@/components/ItineraryAccordion";
import PackageSectionNav from "@/components/PackageSectionNav";
import PackageStickyCTA from "@/components/PackageStickyCTA";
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
import { SeasonPricePanel } from "@/components/SeasonPricing";

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  try {
    const { data } = await getSupabase().from("tour_packages").select("slug");
    return (data ?? []).map((row) => ({ slug: row.slug }));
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
    if (data) return { ...data, priceKES: data.price_kes ?? null };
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

function inferCountry(pkg: { name: string; slug: string; description: string }): string {
  const text = `${pkg.slug} ${pkg.name} ${pkg.description}`.toLowerCase();
  const kenyaSignals = ["kenya", "masai mara", "maasai mara", "mara", "nakuru", "naivasha", "amboseli", "tsavo", "samburu", "nairobi", "diani", "lamu", "ol pejeta", "mount kenya", "mt kenya", "hells gate", "hell's gate"];
  const tanzaniaSignals = ["tanzania", "serengeti", "ngorongoro", "kilimanjaro", "tarangire", "arusha", "manyara", "zanzibar", "selous", "nyerere"];
  const hasKenya = kenyaSignals.some((s) => text.includes(s));
  const hasTanzania = tanzaniaSignals.some((s) => text.includes(s));
  if (hasKenya && hasTanzania) return "Kenya & Tanzania";
  if (hasTanzania) return "Tanzania";
  return "Kenya";
}

async function getSimilarPackages(pkg: {
  slug: string;
  type: string;
  name: string;
  description: string;
}): Promise<SimilarPackage[]> {
  const country = inferCountry(pkg);
  try {
    const { data } = await getSupabase()
      .from("tour_packages")
      .select("name, slug, image, price, duration, description, notes")
      .eq("type", pkg.type)
      .neq("slug", pkg.slug)
      .limit(12);
    const rows = (data ?? []) as (SimilarPackage & { name: string; slug: string; description: string })[];
    const sameCountry = rows.filter((r) => inferCountry(r) === country);
    const picked = (sameCountry.length >= 3 ? sameCountry : rows).slice(0, 3);
    return picked.map(({ name, slug, image, price, duration, description, notes }) => ({
      name,
      slug,
      image,
      price,
      duration,
      description,
      notes: notes ?? null,
    }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const pkg = await getPackage(slug);
  if (!pkg) return { title: "Package Not Found" };

  const title = tourMetaTitle(pkg.name, pkg.duration, pkg.type);
  const description = buildMetaDescription(pkg.description);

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

  const typeLabel = typeLabelFor(pkg.type);
  const noun = pkg.type === "beach" ? "Holiday" : "Safari";
  const { ratesLines, otherNotes } = splitPackageNotes(pkg.notes);
  const seasonPricing = parseSeasonPricing({ notes: pkg.notes, description: pkg.description, price: pkg.price });
  const similar = await getSimilarPackages(pkg);

  return (
    <>
    <main className="min-h-screen">
      <TourPackageJsonLd
        name={pkg.name}
        description={pkg.description}
        image={pkg.image}
        url={`/holiday-packages/${pkg.slug}`}
        price={seasonPricing?.fromPrice ?? pkg.price}
        duration={pkg.duration}
      />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", item: "/" },
          { name: "Holiday Packages", item: "/holiday-packages" },
          { name: pkg.name, item: `/holiday-packages/${pkg.slug}` },
        ]}
      />

      {/* Hero */}
      <section className="relative h-[62vh] min-h-[460px] flex items-end overflow-hidden">
        <Image
          src={pkg.image}
          alt={pkg.name}
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/10" />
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
              <Badge className="bg-white/15 text-white border-white/20 backdrop-blur">{inferCountry(pkg)}</Badge>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-normal text-white mb-4 max-w-4xl">
              {pkg.name}
            </h1>
            <p className="max-w-2xl text-white/85 text-base sm:text-lg leading-relaxed mb-6">
              {stripSeasonRates(pkg.description).slice(0, 180)}{stripSeasonRates(pkg.description).length > 180 ? "..." : ""}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href={PLAN_SAFARI_ROUTE}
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
        </div>
      </section>

      <PackageSectionNav
        items={[
          { id: "overview", label: "Overview" },
          { id: "highlights", label: "Highlights" },
          { id: "itinerary", label: "Day by Day" },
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
                  <div className="grid sm:grid-cols-2 gap-3">
                    {pkg.highlights.map((h: string) => (
                      <div
                        key={h}
                        className="group/highlight relative flex items-start gap-3 overflow-hidden rounded-2xl border border-accent/30 bg-gradient-to-br from-accent/[0.12] via-card to-card p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/60 hover:shadow-md"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-accent to-primary"
                        />
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent/20 text-primary ring-1 ring-accent/35 transition-colors duration-300 group-hover/highlight:bg-accent/30">
                          <Sparkles className="size-4" />
                        </span>
                        <span className="pt-1 text-sm font-semibold leading-snug text-foreground">{h}</span>
                      </div>
                    ))}
                  </div>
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
                    <ul className="space-y-3">
                      {pkg.included.map((item: string) => (
                        <li key={item} className="flex items-start gap-3 text-sm text-muted-foreground">
                          <Check className="size-4 text-primary shrink-0 mt-0.5" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </AnimatedSection>
              </div>

              <AnimatedSection>
                <div className="rounded-2xl bg-card ring-1 ring-foreground/10 p-6">
                  <h3 className="font-semibold text-foreground mb-1">Not included</h3>
                  <p className="text-xs text-muted-foreground mb-4">Usually arranged separately.</p>
                  <ul className="space-y-3">
                    {pkg.excluded.map((item: string) => (
                      <li key={item} className="flex items-start gap-3 text-sm text-muted-foreground">
                        <X className="mt-0.5 size-4 shrink-0 text-muted-foreground/60" />
                        {item}
                      </li>
                    ))}
                  </ul>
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
                      href={PLAN_SAFARI_ROUTE}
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
      price={0}
      priceKES={pkg.priceKES}
      noun={noun}
      fromPrice={seasonPricing?.hasComparison ? seasonPricing.fromPrice : null}
      seasonLabel={seasonPricing?.hasComparison ? "low season" : null}
    />
    </>
  );
}
