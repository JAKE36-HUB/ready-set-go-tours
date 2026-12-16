"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import AnimatedSection from "@/components/AnimatedSection";
import { PLAN_SAFARI_ROUTE, whatsappLink, whatsappPackageLink } from "@/lib/constants";
import { parseSeasonPricing, stripSeasonRates } from "@/lib/season-pricing";
import { Clock, Bed, Utensils, Car, ArrowUpDown, ArrowRight, MapPin, MessageCircle, HeartHandshake, Check, Sparkles, Search, X } from "lucide-react";

const SORT_OPTIONS = [
  { value: "recommended", label: "Recommended" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
  { value: "duration-short", label: "Duration: Short to Long" },
  { value: "duration-long", label: "Duration: Long to Short" },
  { value: "name", label: "Name: A to Z" },
] as const;

// Render cards in batches so a long catalogue doesn't create all its DOM and
// request all its images on the first mobile paint. "Load more" reveals the rest.
const PAGE_SIZE = 12;

const TYPE_LABEL: Record<string, string> = {
  safari: "Safari",
  group: "Group Safari",
  mountain: "Mountain Trek",
  beach: "Beach",
  cultural: "Cultural",
};

type Country = "Kenya" | "Tanzania" | "Kenya & Tanzania";

const COUNTRY_OPTIONS: Array<{ value: "All" | Country; label: string; helper: string }> = [
  { value: "All", label: "All destinations", helper: "See everything" },
  { value: "Kenya", label: "Kenya", helper: "Masai Mara, Amboseli & more" },
  { value: "Tanzania", label: "Tanzania", helper: "Serengeti, Ngorongoro & more" },
  { value: "Kenya & Tanzania", label: "Kenya & Tanzania", helper: "Best of both" },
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

// Luxury packages are shown inside the Private safaris category (there is no
// separate Luxury filter or menu item).
function toCategory(value: string): string {
  const v = value.toLowerCase().trim();
  return v === "luxury" ? "safari" : v;
}

function normalizeCategory(value?: string | null): string {
  if (!value) return "All";
  return toCategory(value);
}

function categoryLabel(type: string): string {
  const t = toCategory(type);
  if (t === "group") return "Group joining safaris";
  if (t === "safari") return "Private safaris";
  if (t === "mountain") return "Mountain treks";
  if (t === "beach") return "Beach holidays";
  if (t === "cultural") return "Cultural tours";
  return TYPE_LABEL[t] || "Safaris";
}

// Pick up to three real package highlights/keywords (falling back to
// activities when highlights are missing) so every card can show what makes
// that particular trip stand out. No copy is invented here.
function packageKeywords(pkg: Pick<PackageCard, "highlights" | "activities">): string[] {
  const source = [...(pkg.highlights ?? []), ...(pkg.activities ?? [])]
    .map((item) => item.trim())
    .filter(Boolean);
  return Array.from(new Set(source)).slice(0, 3);
}

function normalizeCountry(value?: string): "All" | Country {
  if (!value) return "All";
  const v = value.toLowerCase().trim();
  if (v === "kenya") return "Kenya";
  if (v === "tanzania") return "Tanzania";
  if (v === "kenya-tanzania" || v === "kenya & tanzania" || v === "combo" || v === "multi") return "Kenya & Tanzania";
  return "All";
}

function countryToParam(country: "All" | Country): string | null {
  if (country === "Kenya") return "kenya";
  if (country === "Tanzania") return "tanzania";
  if (country === "Kenya & Tanzania") return "kenya-tanzania";
  return null;
}

function durationDays(duration: string): number {
  const match = duration.match(/(\d+)/);
  return match ? Number(match[1]) : 999;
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
  const [activeCategory, setActiveCategory] = useState<string>(() => normalizeCategory(initialType));
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<string>("recommended");
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  const searchParams = useSearchParams();
  const pathname = usePathname();
  const urlCountry = searchParams.get("country");
  const urlType = searchParams.get("type");

  // Keep the filter buttons in sync with the URL. Navigating from the header
  // menu (e.g. Private safaris -> ?type=safari) only changes the query string,
  // so this component is not remounted and its initial state would otherwise
  // stay on the previous filter.
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    setActiveCountry(normalizeCountry(urlCountry ?? undefined));
    setActiveCategory(normalizeCategory(urlType));
    setQuery("");
    setVisibleCount(PAGE_SIZE);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [urlCountry, urlType]);

  // Update the URL when a filter button is clicked so the view can be shared
  // or refreshed without losing the selected destination and trip style.
  const syncUrl = (country: "All" | Country, category: string) => {
    const params = new URLSearchParams(window.location.search);
    const countryParam = countryToParam(country);
    if (countryParam) params.set("country", countryParam);
    else params.delete("country");

    if (category && category !== "All") params.set("type", toCategory(category));
    else params.delete("type");

    const query = params.toString();
    window.history.replaceState(null, "", `${pathname}${query ? `?${query}` : ""}`);
    // Native replaceState does not emit popstate, which the header listens to
    // for its active-link state.
    window.dispatchEvent(new PopStateEvent("popstate"));
  };

  const enriched = useMemo(
    () =>
      packages.map((p) => {
        const country = inferCountry(p);
        return {
          ...p,
          country,
          category: toCategory(p.type),
          keywords: packageKeywords(p),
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
    const order = ["group", "safari", "mountain", "beach", "cultural"];
    types.sort((a, b) => {
      const ia = order.indexOf(a);
      const ib = order.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || a.localeCompare(b);
    });
    return [{ value: "All", label: "All trip styles" }, ...types.map((t) => ({ value: t, label: categoryLabel(t) }))];
  }, [visibleByCountry]);

  // Reset category when it no longer exists for the selected country
  const effectiveCategory = categoryOptions.some((c) => c.value === activeCategory) ? activeCategory : "All";

  const filtered = useMemo(() => {
    let pkgs = [...visibleByCountry];

    if (effectiveCategory !== "All") {
      pkgs = pkgs.filter((p) => p.category === effectiveCategory.toLowerCase());
    }

    const needle = query.trim().toLowerCase();
    if (needle) {
      pkgs = pkgs.filter((p) => {
        const haystack = [
          p.name,
          p.description,
          p.country,
          p.duration,
          p.accommodation,
          p.type,
          categoryLabel(p.type),
          ...(p.keywords ?? []),
          ...(p.highlights ?? []),
          ...(p.activities ?? []),
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(needle);
      });
    }

    const priceOf = (p: (typeof pkgs)[number]) => p.season?.fromPrice ?? p.price;

    switch (sortBy) {
      case "price-low":
        pkgs.sort((a, b) => priceOf(a) - priceOf(b) || a.name.localeCompare(b.name));
        break;
      case "price-high":
        pkgs.sort((a, b) => priceOf(b) - priceOf(a) || a.name.localeCompare(b.name));
        break;
      case "duration-short":
        pkgs.sort((a, b) => durationDays(a.duration) - durationDays(b.duration));
        break;
      case "duration-long":
        pkgs.sort((a, b) => durationDays(b.duration) - durationDays(a.duration));
        break;
      case "name":
        pkgs.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "recommended":
      default:
        // Keep stable curated order (name order from source) for predictability.
        pkgs.sort((a, b) => a.name.localeCompare(b.name));
        break;
    }

    return pkgs;
  }, [visibleByCountry, effectiveCategory, query, sortBy]);

  const visible = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);
  const hasMore = filtered.length > visible.length;
  const remainingCount = Math.max(0, filtered.length - visible.length);

  const activeCountryLabel = COUNTRY_OPTIONS.find((c) => c.value === activeCountry)?.label ?? "Safaris";
  const activeSortLabel = SORT_OPTIONS.find((option) => option.value === sortBy)?.label ?? "Recommended";
  const trimmedQuery = query.trim();
  const hasActiveFilters =
    activeCountry !== "All" ||
    effectiveCategory !== "All" ||
    trimmedQuery !== "" ||
    sortBy !== "recommended";

  const clearAllFilters = () => {
    setActiveCountry("All");
    setActiveCategory("All");
    setQuery("");
    setSortBy("recommended");
    setVisibleCount(PAGE_SIZE);
    syncUrl("All", "All");
  };

  const removeCountryFilter = () => {
    setActiveCountry("All");
    setVisibleCount(PAGE_SIZE);
    syncUrl("All", effectiveCategory);
  };

  const removeCategoryFilter = () => {
    setActiveCategory("All");
    setVisibleCount(PAGE_SIZE);
    syncUrl(activeCountry, "All");
  };

  return (
    <>
      <section className="py-12 sm:py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <AnimatedSection>
            <div className="mb-8 rounded-[1.75rem] border border-primary/10 bg-primary/[0.04] p-5 sm:p-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="max-w-2xl">
                  <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary mb-2">
                    <HeartHandshake className="size-4" />
                    Easy to choose
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-normal text-foreground">Find a safari that feels right for you</h2>
                  <p className="mt-2 text-sm sm:text-base text-muted-foreground leading-relaxed">
                    Start with the destination, then pick a trip style. Every safari can be tailored to your dates, budget, and travel pace. If you are unsure, open any safari and we&apos;ll help you plan it.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 md:shrink-0">
                  <Link
                    prefetch={false}
                    href={PLAN_SAFARI_ROUTE}
                    className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
                  >
                    Help me choose
                  </Link>
                  <a
                    href={whatsappLink("Hello Ready Set Go Safaris, I'm not sure which safari to choose. Please help me pick the best option.")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-border bg-card px-5 text-sm font-medium text-foreground transition hover:border-primary/40 hover:bg-primary/5"
                  >
                    <MessageCircle className="size-4 text-[#25D366]" />
                    Ask on WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </AnimatedSection>

          <AnimatedSection>
            <div className="flex flex-col gap-6 mb-10">
              <div>
                <label htmlFor="package-search" className="mb-3 block text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                  Search safaris
                </label>
                <div className="relative max-w-2xl">
                  <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                  <input
                    id="package-search"
                    type="search"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setVisibleCount(PAGE_SIZE);
                    }}
                    placeholder="Search by destination, highlight, trip style or duration..."
                    className="h-12 w-full rounded-2xl border border-border bg-card pl-11 pr-11 text-sm text-foreground shadow-sm outline-none transition placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
                    autoComplete="off"
                  />
                  {query ? (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery("");
                        setVisibleCount(PAGE_SIZE);
                      }}
                      className="absolute right-3 top-1/2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
                      aria-label="Clear safari search"
                    >
                      <X className="size-4" />
                    </button>
                  ) : null}
                </div>
              </div>

              {hasActiveFilters ? (
                <div className="rounded-2xl border border-primary/15 bg-card/80 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="mr-1 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                      Active filters
                    </span>
                    {trimmedQuery ? (
                      <button
                        type="button"
                        onClick={() => {
                          setQuery("");
                          setVisibleCount(PAGE_SIZE);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/[0.06] px-3 py-1.5 text-xs font-medium text-foreground transition hover:border-primary/40 hover:bg-primary/10"
                        aria-label={`Remove search filter ${trimmedQuery}`}
                      >
                        Search: &ldquo;{trimmedQuery}&rdquo;
                        <X className="size-3.5 text-muted-foreground" />
                      </button>
                    ) : null}
                    {activeCountry !== "All" ? (
                      <button
                        type="button"
                        onClick={removeCountryFilter}
                        className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/[0.06] px-3 py-1.5 text-xs font-medium text-foreground transition hover:border-primary/40 hover:bg-primary/10"
                        aria-label={`Remove destination filter ${activeCountryLabel}`}
                      >
                        {activeCountryLabel}
                        <X className="size-3.5 text-muted-foreground" />
                      </button>
                    ) : null}
                    {effectiveCategory !== "All" ? (
                      <button
                        type="button"
                        onClick={removeCategoryFilter}
                        className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/[0.06] px-3 py-1.5 text-xs font-medium text-foreground transition hover:border-primary/40 hover:bg-primary/10"
                        aria-label={`Remove trip style filter ${categoryLabel(effectiveCategory)}`}
                      >
                        {categoryLabel(effectiveCategory)}
                        <X className="size-3.5 text-muted-foreground" />
                      </button>
                    ) : null}
                    {sortBy !== "recommended" ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSortBy("recommended");
                          setVisibleCount(PAGE_SIZE);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/[0.06] px-3 py-1.5 text-xs font-medium text-foreground transition hover:border-primary/40 hover:bg-primary/10"
                        aria-label={`Reset sort to recommended instead of ${activeSortLabel}`}
                      >
                        Sort: {activeSortLabel}
                        <X className="size-3.5 text-muted-foreground" />
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="ml-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary/[0.07]"
                    >
                      Clear all filters
                    </button>
                  </div>
                </div>
              ) : null}

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent mb-3">1. Where would you like to go?</p>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" role="group" aria-label="Safari destination">
                  {COUNTRY_OPTIONS.map((option) => {
                    const count = countryCounts[option.value] ?? 0;
                    if (option.value !== "All" && count === 0) return null;
                    const active = activeCountry === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setActiveCountry(option.value);
                          setActiveCategory("All");
                          setQuery("");
                          setVisibleCount(PAGE_SIZE);
                          syncUrl(option.value, "All");
                        }}
                        className={`group/choice text-left rounded-2xl border px-4 py-4 transition-all duration-300 ${
                          active
                            ? "border-primary bg-primary text-primary-foreground shadow-premium ring-2 ring-accent/40 ring-offset-2 ring-offset-background"
                            : "bg-card border-border text-foreground hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/[0.03] hover:shadow-card"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <span className="flex items-center gap-1.5 text-sm font-semibold">
                              {active ? <Check className="size-3.5 shrink-0 stroke-[2.5]" /> : null}
                              {option.label}
                            </span>
                            <span className={`mt-1 block text-xs ${active ? "text-primary-foreground/75" : "text-muted-foreground"}`}>{option.helper}</span>
                          </div>
                          <span className={`inline-flex min-w-7 items-center justify-center rounded-full px-2 py-1 text-[11px] font-semibold transition-colors ${active ? "bg-white/15 text-white ring-1 ring-white/20" : "bg-muted text-muted-foreground group-hover/choice:bg-primary/10 group-hover/choice:text-primary"}`}>{count}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground mb-3">2. What kind of trip do you want?</p>
                <div className="flex flex-wrap gap-2" aria-label="Safari category">
                  {categoryOptions.map((option) => {
                    const active = effectiveCategory === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setActiveCategory(option.value);
                          setQuery("");
                          setVisibleCount(PAGE_SIZE);
                          syncUrl(activeCountry, option.value);
                        }}
                        className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-medium transition-all duration-300 border ${
                          active
                            ? "bg-primary text-primary-foreground border-primary shadow-premium scale-[1.02]"
                            : "bg-card border-border text-muted-foreground hover:-translate-y-0.5 hover:border-primary/30 hover:bg-primary/[0.03] hover:text-foreground"
                        }`}
                      >
                        {active ? <Check className="size-3.5 shrink-0 stroke-[2.5]" /> : null}
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 flex-wrap rounded-2xl bg-muted/30 px-4 py-3">
                <p className="text-sm text-muted-foreground" aria-live="polite" aria-atomic="true">
                  Showing <span className="font-semibold text-foreground">{visible.length}</span>
                  {hasMore ? <> of <span className="font-semibold text-foreground">{filtered.length}</span></> : null}{" "}
                  {filtered.length === 1 ? "safari" : "safaris"}
                  {activeCountry !== "All" ? <> in <span className="font-medium text-foreground">{activeCountryLabel}</span></> : null}
                  {effectiveCategory !== "All" ? <> · <span className="font-medium text-foreground">{categoryLabel(effectiveCategory)}</span></> : null}
                  {trimmedQuery ? <> matching <span className="font-medium text-foreground">&ldquo;{trimmedQuery}&rdquo;</span></> : null}
                </p>
                <div className="flex items-center gap-2">
                  <ArrowUpDown className="size-4 text-muted-foreground" aria-hidden="true" />
                  <label className="text-sm text-muted-foreground" htmlFor="package-sort">Sort by</label>
                  <select
                    id="package-sort"
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value);
                      setVisibleCount(PAGE_SIZE);
                    }}
                    className="text-sm bg-card border border-border rounded-lg px-3 py-2 outline-none focus:border-primary"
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
              <AnimatedSection key={pkg.id} delay={i * 0.05} className="h-full">
                <div className="group spotlight-card relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-border/80 bg-card shadow-card transition-all duration-500 hover:-translate-y-1.5 hover:border-accent/45 hover:shadow-card-hover focus-within:-translate-y-1 focus-within:border-accent/45 focus-within:shadow-card-hover">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 z-20 h-1 origin-left scale-x-0 bg-gradient-to-r from-accent via-[#F8D79A] to-primary transition-transform duration-500 group-hover:scale-x-100 group-focus-within:scale-x-100"
                  />
                  <Link prefetch={false} href={`/holiday-packages/${pkg.slug}`} className="block" aria-label={`View details for ${pkg.name}`}>
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <Image
                        src={pkg.image}
                        alt={pkg.name}
                        fill
                        className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.07]"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent transition-colors duration-500 group-hover:from-black/75 group-hover:via-black/20" />
                      <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                        <Badge className="border-0 bg-background/92 px-3 py-1 text-xs font-semibold text-foreground backdrop-blur hover:bg-background/92">
                          {TYPE_LABEL[pkg.category] || "Safari"}
                        </Badge>
                      </div>
                      <div className="absolute top-3 right-3">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#06101C]/55 px-2.5 py-1 text-[10px] font-medium text-white ring-1 ring-white/15 backdrop-blur">
                          <MapPin className="size-3 text-[#F7CE84]" />
                          {pkg.country}
                        </span>
                      </div>
                      <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-3">
                        <div className="rounded-2xl bg-[#06101C]/55 px-3 py-2 text-white ring-1 ring-white/15 backdrop-blur">
                          <p className="text-[10px] uppercase tracking-[0.14em] text-white/70">Duration</p>
                          <p className="text-sm font-semibold leading-tight">{pkg.duration}</p>
                        </div>
                        <span className="hidden translate-y-2 items-center gap-1.5 rounded-full bg-white/95 px-3 py-2 text-xs font-semibold text-primary opacity-0 shadow-lg ring-1 ring-black/5 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 sm:inline-flex">
                          View trip <ArrowRight className="size-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>

                  <div className="flex flex-col flex-1 p-5 sm:p-6">
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-accent transition-colors duration-300 group-hover:text-primary">
                      {pkg.country} · {categoryLabel(pkg.category)}
                    </p>
                    <h3 className="mb-2 font-display text-xl font-normal leading-snug text-foreground">
                      <Link prefetch={false} href={`/holiday-packages/${pkg.slug}`} className="transition-colors duration-300 group-hover:text-primary">
                        {pkg.name}
                      </Link>
                    </h3>
                    {pkg.keywords.length > 0 ? (
                      <div className="mb-4">
                        <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
                          <Sparkles className="size-3.5 text-accent" />
                          Key highlights
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {pkg.keywords.map((keyword) => (
                            <span
                              key={keyword}
                              className="inline-flex max-w-full items-start gap-1.5 rounded-2xl border border-accent/25 bg-gradient-to-r from-accent/[0.12] to-accent/[0.04] px-2.5 py-1.5 text-[11px] font-medium leading-snug text-foreground transition-colors duration-300 group-hover:border-accent/45"
                            >
                              <span className="mt-1 size-1.5 shrink-0 rounded-full bg-accent" />
                              <span className="min-w-0">{keyword}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    ) : null}
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">
                      {stripSeasonRates(pkg.description)}
                    </p>

                    <div className="mb-5 rounded-2xl border border-transparent bg-muted/35 p-4 transition-colors duration-300 group-hover:border-primary/10 group-hover:bg-primary/[0.04]">
                      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">At a glance</p>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Clock className="size-3.5 shrink-0 text-accent" />
                          <span>{pkg.duration}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Bed className="size-3.5 shrink-0 text-accent" />
                          <span className="line-clamp-1">{pkg.accommodation || "Comfortable stays"}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Utensils className="size-3.5 shrink-0 text-accent" />
                          <span className="line-clamp-1">{pkg.meals || "Meals as per itinerary"}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Car className="size-3.5 shrink-0 text-accent" />
                          <span className="line-clamp-1">{pkg.transport || "Transport included"}</span>
                        </div>
                      </div>
                    </div>

                    <p className="mb-4 text-xs text-muted-foreground">
                      Tailored quote based on your dates, group size, and accommodation style.
                    </p>

                    <div className="flex gap-3 border-t border-border pt-4">
                      <Link
                        prefetch={false}
                        href={`/holiday-packages/${pkg.slug}`}
                        className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-all duration-300 hover:bg-primary/90"
                      >
                        View details <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                      </Link>
                      <a
                        href={whatsappPackageLink(pkg.name)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground transition-all duration-300 hover:border-[#25D366]/40 hover:bg-[#25D366]/5"
                        aria-label={`Ask about ${pkg.name} on WhatsApp`}
                      >
                        <MessageCircle className="size-4 text-[#25D366]" />
                        <span className="hidden sm:inline">WhatsApp</span>
                      </a>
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
                Show {Math.min(PAGE_SIZE, remainingCount)} more {remainingCount === 1 ? "safari" : "safaris"}
                <span className="font-normal text-muted-foreground">({remainingCount} remaining)</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>
              <p className="mt-3 text-xs text-muted-foreground">You can also ask us to recommend the best safari for your dates and budget.</p>
            </div>
          )}

          {filtered.length === 0 && (
            <div className="text-center py-16 px-6 rounded-[1.75rem] border border-border bg-card">
              <p className="font-display text-2xl text-foreground mb-2">
                {trimmedQuery ? <>No safaris match &ldquo;{trimmedQuery}&rdquo;</> : "No safaris match this filter yet"}
              </p>
              <p className="text-muted-foreground text-base mb-6 max-w-md mx-auto">
                Try a different search, destination or trip style. You can also tell us what you want and we&apos;ll recommend the right safari.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground"
                >
                  Clear filters &amp; show all safaris
                </button>
                <Link prefetch={false} href={PLAN_SAFARI_ROUTE} className="inline-flex h-11 items-center justify-center rounded-full border border-border px-6 text-sm font-medium text-foreground hover:bg-muted/40">
                  Help me choose
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
