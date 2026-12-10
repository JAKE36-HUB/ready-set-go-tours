"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import AnimatedSection from "@/components/AnimatedSection";
import { PLAN_SAFARI_ROUTE } from "@/lib/constants";
import { parseSeasonPricing, stripSeasonRates } from "@/lib/season-pricing";
import { SeasonPriceRows } from "@/components/SeasonPricing";
import { Clock, Bed, Utensils, Car, ArrowUpDown, ArrowRight, MapPin } from "lucide-react";

const SORT_OPTIONS = [
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "duration", label: "Duration" },
  { value: "name", label: "Name" },
] as const;

// Render cards in batches so a long catalogue doesn't create all its DOM and
// request all its images on the first mobile paint. "Load more" reveals the rest.
const PAGE_SIZE = 12;

const TYPE_LABEL: Record<string, string> = {
  safari: "Safari",
  group: "Group Safari",
  luxury: "Luxury Safari",
  mountain: "Mountain Trek",
  beach: "Beach",
  cultural: "Cultural",
};

type Country = "Kenya" | "Tanzania" | "Kenya & Tanzania";

const COUNTRY_OPTIONS: Array<{ value: "All" | Country; label: string }> = [
  { value: "All", label: "All Safaris" },
  { value: "Kenya", label: "Kenya Safaris" },
  { value: "Tanzania", label: "Tanzania Safaris" },
  { value: "Kenya & Tanzania", label: "Kenya & Tanzania" },
];

function inferCountry(pkg: Pick<PackageCard, "name" | "slug" | "description">): Country {
  const text = `${pkg.slug} ${pkg.name} ${pkg.description}`.toLowerCase();

  const kenyaSignals = [
    "kenya",
    "masai mara",
    "maasai mara",
    "mara",
    "nakuru",
    "naivasha",
    "amboseli",
    "tsavo",
    "samburu",
    "nairobi",
    "diani",
    "lamu",
    "hells gate",
    "hell's gate",
    "ol pejeta",
    "mount kenya",
    "mt kenya",
  ];
  const tanzaniaSignals = [
    "tanzania",
    "serengeti",
    "ngorongoro",
    "kilimanjaro",
    "tarangire",
    "arusha",
    "manyara",
    "zanzibar",
    "selous",
    "nyerere",
  ];

  const hasKenya = kenyaSignals.some((s) => text.includes(s));
  const hasTanzania = tanzaniaSignals.some((s) => text.includes(s));

  if (hasKenya && hasTanzania) return "Kenya & Tanzania";
  if (hasTanzania) return "Tanzania";
  if (hasKenya) return "Kenya";

  // Fallback by common trek naming
  if (text.includes("kilimanjaro")) return "Tanzania";
  return "Kenya";
}

function categoryLabel(type: string): string {
  const t = type.toLowerCase();
  if (t === "group") return "Group Safaris";
  if (t === "luxury") return "Luxury Safaris";
  if (t === "safari") return "Private Safaris";
  if (t === "mountain") return "Mountain Treks";
  if (t === "beach") return "Beach Holidays";
  if (t === "cultural") return "Cultural Tours";
  return TYPE_LABEL[type.toLowerCase()] || "Safaris";
}

function normalizeCountry(value?: string): "All" | Country {
  if (!value) return "All";
  const v = value.toLowerCase().trim();
  if (v === "kenya") return "Kenya";
  if (v === "tanzania") return "Tanzania";
  if (v === "kenya-tanzania" || v === "kenya & tanzania" || v === "combo" || v === "multi") return "Kenya & Tanzania";
  return "All";
}

export interface PackageCard {
  id: number;
  name: string;
  slug: string;
  image: string;
  description: string;
  price: number;
  duration: string;
  type: string;
  accommodation: string;
  meals: string;
  transport: string;
  activities: string[];
  highlights: string[];
  priceKES: number | null;
  notes?: string | null;
}

export default function PackagesBrowser({
  packages,
  initialType,
  initialCountry,
}: {
  packages: PackageCard[];
  initialType?: string;
  initialCountry?: string;
}) {
  const [activeCountry, setActiveCountry] = useState<"All" | Country>(normalizeCountry(initialCountry));
  const [activeCategory, setActiveCategory] = useState<string>(() => {
    if (!initialType) return "All";
    return initialType.toLowerCase();
  });
  const [sortBy, setSortBy] = useState<string>("price-asc");
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  const enriched = useMemo(
    () =>
      packages.map((p) => {
        const country = inferCountry(p);
        return {
          ...p,
          country,
          category: p.type.toLowerCase(),
          season: parseSeasonPricing({
            notes: p.notes,
            description: p.description,
            price: p.price,
          }),
        };
      }),
    [packages]
  );

  const countryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: enriched.length, Kenya: 0, Tanzania: 0, "Kenya & Tanzania": 0 };
    for (const p of enriched) counts[p.country] = (counts[p.country] || 0) + 1;
    return counts;
  }, [enriched]);

  const visibleByCountry = useMemo(() => {
    if (activeCountry === "All") return enriched;
    return enriched.filter((p) => p.country === activeCountry);
  }, [enriched, activeCountry]);

  const categoryOptions = useMemo(() => {
    const types = Array.from(new Set(visibleByCountry.map((p) => p.category)));
    const order = ["group", "safari", "luxury", "mountain", "beach", "cultural"];
    types.sort((a, b) => {
      const ia = order.indexOf(a);
      const ib = order.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || a.localeCompare(b);
    });
    return [{ value: "All", label: "All Categories" }, ...types.map((t) => ({ value: t, label: categoryLabel(t) }))];
  }, [visibleByCountry]);

  // Reset category when it no longer exists for the selected country
  const effectiveCategory = categoryOptions.some((c) => c.value === activeCategory) ? activeCategory : "All";

  const filtered = useMemo(() => {
    let pkgs = [...visibleByCountry];

    if (effectiveCategory !== "All") {
      pkgs = pkgs.filter((p) => p.category === effectiveCategory.toLowerCase());
    }

    switch (sortBy) {
      case "price-asc":
        pkgs.sort((a, b) => (a.season?.fromPrice ?? a.price) - (b.season?.fromPrice ?? b.price));
        break;
      case "price-desc":
        pkgs.sort((a, b) => (b.season?.fromPrice ?? b.price) - (a.season?.fromPrice ?? a.price));
        break;
      case "duration":
        pkgs.sort((a, b) => parseInt(a.duration) - parseInt(b.duration));
        break;
      case "name":
        pkgs.sort((a, b) => a.name.localeCompare(b.name));
        break;
    }

    return pkgs;
  }, [visibleByCountry, effectiveCategory, sortBy]);

  const visible = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);
  const hasMore = filtered.length > visible.length;

  const activeCountryLabel = COUNTRY_OPTIONS.find((c) => c.value === activeCountry)?.label ?? "Safaris";

  return (
    <>
      <section className="py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <AnimatedSection>
            <div className="flex flex-col gap-5 mb-10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent mb-3">Browse by destination</p>
                <div className="flex flex-wrap gap-2" role="tablist" aria-label="Safari destination">
                  {COUNTRY_OPTIONS.map((option) => {
                    const count = countryCounts[option.value] ?? 0;
                    if (option.value !== "All" && count === 0) return null;
                    const active = activeCountry === option.value;
                    return (
                      <button
                        key={option.value}
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          setActiveCountry(option.value);
                          setActiveCategory("All");
                          setVisibleCount(PAGE_SIZE);
                        }}
                        className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all border ${
                          active
                            ? "gradient-primary text-white border-transparent shadow-premium"
                            : "bg-card border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                        }`}
                      >
                        <span>{option.label}</span>
                        <span className={`text-[11px] ${active ? "text-white/75" : "text-muted-foreground/70"}`}>{count}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground mb-3">
                  {activeCountry === "All" ? "Safari categories" : `${activeCountryLabel} categories`}
                </p>
                <div className="flex flex-wrap gap-2" aria-label="Safari category">
                  {categoryOptions.map((option) => {
                    const active = effectiveCategory === option.value;
                    return (
                      <button
                        key={option.value}
                        onClick={() => {
                          setActiveCategory(option.value);
                          setVisibleCount(PAGE_SIZE);
                        }}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all border ${
                          active
                            ? "bg-primary/10 text-primary border-primary/30"
                            : "bg-card border-border text-muted-foreground hover:border-primary/30 hover:text-foreground"
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 flex-wrap">
                <p className="text-sm text-muted-foreground">
                  Showing <span className="font-semibold text-foreground">{visible.length}</span>
                  {hasMore ? <> of <span className="font-semibold text-foreground">{filtered.length}</span></> : null}{" "}
                  {filtered.length === 1 ? "safari" : "safaris"}
                  {activeCountry !== "All" ? <> in <span className="font-medium text-foreground">{activeCountry}</span></> : null}
                  {effectiveCategory !== "All" ? <> · <span className="font-medium text-foreground">{categoryLabel(effectiveCategory)}</span></> : null}
                </p>
                <div className="flex items-center gap-2">
                  <ArrowUpDown className="size-4 text-muted-foreground" />
                  <select
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value);
                      setVisibleCount(PAGE_SIZE);
                    }}
                    className="text-sm bg-card border border-border rounded-lg px-3 py-1.5 outline-none focus:border-primary"
                    aria-label="Sort packages"
                  >
                    {SORT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </AnimatedSection>

          <h2 className="sr-only">Safari and holiday packages</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((pkg, i) => (
              <AnimatedSection key={pkg.id} delay={i * 0.05}>
                <div className="group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-border bg-card shadow-card transition-all duration-500 hover:-translate-y-1 hover:shadow-card-hover">
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <Image
                      src={pkg.image}
                      alt={pkg.name}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
                    <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                      <Badge className="border-0 bg-background/90 px-3 py-1 text-xs font-semibold text-foreground backdrop-blur hover:bg-background/90">
                        {TYPE_LABEL[pkg.type] || "Safari"}
                      </Badge>
                    </div>
                    <div className="absolute top-3 right-3">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#06101C]/55 px-2.5 py-1 text-[10px] font-medium text-white ring-1 ring-white/15 backdrop-blur">
                        <MapPin className="size-3 text-[#F7CE84]" />
                        {pkg.country}
                      </span>
                    </div>
                    <div className="absolute bottom-3 right-3 rounded-2xl bg-[#06101C]/70 px-3 py-2 text-white ring-1 ring-white/15 backdrop-blur">
                      <span className="text-sm font-semibold leading-none">Price on request</span>
                    </div>
                  </div>

                  <div className="flex flex-col flex-1 p-6">
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
                      {pkg.country} · {categoryLabel(pkg.category)}
                    </p>
                    <h3 className="mb-3 font-display text-xl font-normal leading-snug text-foreground">
                      {pkg.name}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-5 flex-1">
                      {stripSeasonRates(pkg.description)}
                    </p>

                    <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 mb-6">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="size-3.5 shrink-0 text-accent" />
                        {pkg.duration}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Bed className="size-3.5 shrink-0 text-accent" />
                        <span className="line-clamp-1">{pkg.accommodation}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Utensils className="size-3.5 shrink-0 text-accent" />
                        {pkg.meals}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Car className="size-3.5 shrink-0 text-accent" />
                        {pkg.transport}
                      </div>
                    </div>

                    <p className="mb-4 text-sm font-medium text-foreground">Price on request</p>

                    <div className="flex gap-3 border-t border-border pt-2">
                      <Link
                        href={`/holiday-packages/${pkg.slug}`}
                        className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-border bg-card text-sm font-medium text-foreground transition-all duration-300 hover:border-primary/40 hover:bg-primary/5"
                      >
                        View Safari <ArrowRight className="size-4" />
                      </Link>
                      <Link
                        href={PLAN_SAFARI_ROUTE}
                        className="inline-flex h-11 flex-1 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground transition-all duration-300 hover:bg-primary/90"
                      >
                        Plan This Safari
                      </Link>
                    </div>
                  </div>
                </div>
              </AnimatedSection>
            ))}
          </div>

          {hasMore && (
            <div className="mt-10 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-border bg-card px-8 text-sm font-semibold text-foreground transition-all duration-300 hover:border-primary/40 hover:bg-primary/5"
              >
                Load more safaris <ArrowRight className="size-4" />
              </button>
            </div>
          )}

          {filtered.length === 0 && (
            <div className="text-center py-20">
              <p className="text-muted-foreground text-lg">
                No safaris found for this selection. Try a different country or category.
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
