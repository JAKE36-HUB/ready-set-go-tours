import Image from "next/image"
import Link from "next/link"
import { Clock, Bed, ArrowRight, Sparkles } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { TiltCard } from "@/components/motion/TiltCard"
import { TOUR_PACKAGES, PLAN_SAFARI_ROUTE } from "@/lib/constants"
import { Reveal } from "@/components/Reveal"

const FEATURED_SLUGS = [
  "maasai-mara-3-days-group",
  "kenya-tanzania-combo",
  "tanzania-northern-circuit",
  "masai-mara-luxury-safari-4-days",
  "ultimate-kenya-safari",
  "amboseli-tsavo-gateway",
]

const typeLabel: Record<string, string> = {
  safari: "Safari",
  group: "Group Safari",
  luxury: "Safari",
  mountain: "Trek",
  beach: "Beach",
  cultural: "Cultural",
}

function inferCountry(name: string, slug: string): string {
  const text = `${slug} ${name}`.toLowerCase()
  const kenya = ["kenya", "masai", "mara", "nakuru", "naivasha", "amboseli", "tsavo", "samburu", "hells gate", "mount kenya"]
  const tz = ["tanzania", "serengeti", "ngorongoro", "kilimanjaro", "tarangire", "arusha", "manyara", "zanzibar"]
  const hasKenya = kenya.some((s) => text.includes(s))
  const hasTz = tz.some((s) => text.includes(s))
  if (hasKenya && hasTz) return "Kenya & Tanzania"
  if (hasTz) return "Tanzania"
  return "Kenya"
}

export function FeaturedSafaris() {

  const packages = FEATURED_SLUGS
    .map((slug) => TOUR_PACKAGES.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))

  return (
    <section className="relative overflow-hidden bg-background py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal
          className="mx-auto mb-14 max-w-2xl text-center"
        >
          <span className="eyebrow">Find your safari</span>
          <h2 className="mb-4 mt-4 font-display text-3xl font-normal leading-tight text-foreground sm:text-4xl lg:text-5xl">
            Safaris worth planning a trip around
          </h2>
          <p className="mx-auto max-w-xl text-base text-muted-foreground">
            Private and group journeys across Kenya and Tanzania — each one fully customisable.
          </p>
        </Reveal>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {packages.map((pkg) => (
            <TiltCard
              key={pkg.slug}
              className="group relative flex flex-col overflow-hidden rounded-[1.75rem] border border-border bg-card shadow-card transition-all duration-500 hover:-translate-y-1.5 hover:shadow-card-hover"
            >
              <div className="relative h-60 overflow-hidden">
                <Image
                  src={pkg.image}
                  alt={pkg.name}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                  <Badge className="border-0 bg-background/90 px-3 py-1 text-xs font-semibold text-foreground backdrop-blur hover:bg-background/90">
                    {typeLabel[pkg.type] || "Safari"}
                  </Badge>
                  <span className="inline-flex items-center rounded-full bg-[#06101C]/55 px-2.5 py-1 text-[10px] font-medium text-white ring-1 ring-white/15 backdrop-blur">
                    {inferCountry(pkg.name, pkg.slug)}
                  </span>
                </div>

              </div>

              <div className="flex flex-1 flex-col p-6">
                <h3 className="mb-2 font-display text-xl font-normal leading-snug text-foreground">
                  {pkg.name}
                </h3>
                {pkg.highlights.length > 0 && (
                  <div className="mb-4 flex flex-wrap gap-1.5">
                    {pkg.highlights.slice(0, 3).map((highlight) => (
                      <span
                        key={highlight}
                        className="inline-flex max-w-full items-start gap-1.5 rounded-full border border-accent/30 bg-accent/[0.07] px-2.5 py-1 text-[11px] font-medium leading-snug text-foreground transition-colors duration-300 group-hover:border-accent/50 group-hover:bg-accent/[0.12]"
                      >
                        <Sparkles className="mt-0.5 size-3 shrink-0 text-accent" />
                        <span className="min-w-0">{highlight}</span>
                      </span>
                    ))}
                  </div>
                )}
                <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 shrink-0 text-accent" />{pkg.duration}</span>
                  <span className="flex min-w-0 items-center gap-1.5"><Bed className="h-3.5 w-3.5 shrink-0 text-accent" /><span className="truncate">{pkg.accommodation}</span></span>
                </div>
                <div className="mt-auto flex items-center gap-3">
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
            </TiltCard>
          ))}
        </div>

        <Reveal
          className="mt-12 text-center"
        >
          <Link href="/holiday-packages">
            <Button variant="outline" className="h-12 border-border px-8 text-sm font-semibold transition-all hover:border-primary hover:text-primary">
              Explore All Safaris <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </Reveal>
      </div>
    </section>
  )
}