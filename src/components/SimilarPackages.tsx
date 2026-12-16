import Image from "next/image";
import Link from "next/link";
import { Clock, ArrowRight } from "lucide-react";
import { parseSeasonPricing, stripSeasonRates } from "@/lib/season-pricing";
import { SeasonPriceRows } from "@/components/SeasonPricing";

export interface SimilarPackage {
  name: string;
  slug: string;
  image: string;
  price: number;
  duration: string;
  description: string;
  notes?: string | null;
  type?: string;
  country?: string;
}

const TYPE_LABEL: Record<string, string> = {
  safari: "Private safari",
  group: "Group safari",
  mountain: "Mountain trek",
  beach: "Beach holiday",
  cultural: "Cultural tour",
};

function typeLabel(type?: string): string {
  if (!type) return "Safari";
  const key = type.toLowerCase() === "luxury" ? "safari" : type.toLowerCase();
  return TYPE_LABEL[key] || "Safari";
}

export default function SimilarPackages({
  packages,
  title = "Similar Safaris",
}: {
  packages: SimilarPackage[];
  title?: string;
}) {
  if (!packages || packages.length === 0) return null;

  return (
    <section className="py-16 px-6 border-t border-foreground/5 bg-card/40">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">You may also like</p>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-foreground">
              {title}
            </h2>
          </div>
          <Link
            prefetch={false}
            href="/holiday-packages"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm text-primary hover:underline"
          >
            View all <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {packages.map((p) => {
            const season = parseSeasonPricing({
              notes: p.notes,
              description: p.description,
              price: p.price,
            });
            return (
            <Link
              key={p.slug}
              prefetch={false}
              href={`/holiday-packages/${p.slug}`}
              className="group flex flex-col overflow-hidden rounded-[1.5rem] border border-border bg-card shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-accent/40 hover:shadow-card-hover"
              aria-label={`View ${p.name}`}
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <Image
                  src={p.image}
                  alt={`${p.name} — ${p.country ?? ""} ${typeLabel(p.type)}`.trim()}
                  fill
                  loading="lazy"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-transparent" />
                {p.country ? (
                  <span className="absolute left-3 top-3 rounded-full bg-background/90 px-3 py-1 text-[11px] font-semibold text-foreground backdrop-blur">
                    {p.country}
                  </span>
                ) : null}
              </div>
              <div className="flex flex-col flex-1 p-5">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
                  {typeLabel(p.type)}
                </p>
                <h3 className="font-display text-lg font-medium text-foreground mb-2 leading-snug">
                  {p.name}
                </h3>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">
                  {stripSeasonRates(p.description)}
                </p>
                <SeasonPriceRows pricing={season} className="mb-4" />
                <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground pt-3 border-t border-foreground/5">
                  <span className="flex items-center gap-2">
                    <Clock className="size-3.5 text-accent" aria-hidden="true" />
                    {p.duration}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-primary transition-transform duration-300 group-hover:translate-x-0.5">
                    View trip <ArrowRight className="size-3.5" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
