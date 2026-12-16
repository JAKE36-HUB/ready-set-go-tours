import Image from "next/image";
import AnimatedSection from "@/components/AnimatedSection";
import { BreadcrumbJsonLd } from "@/components/JsonLd";
import { getSupabase } from "@/lib/supabase";
import { displayPackageName } from "@/lib/package-name";
import { displayPackageImage } from "@/lib/package-image";
import { isPackageHidden } from "@/lib/hidden-packages";
import PackagesBrowser, { type PackageCard } from "@/components/PackagesBrowser";

export const revalidate = 3600;

export default async function HolidayPackagesPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; country?: string }>;
}) {
  const { type, country } = await searchParams;

  let packages: PackageCard[] = [];
  try {
    const { data } = await getSupabase()
      .from("tour_packages")
      // Only fetch what the listing renders. Selecting "*" used to send every
      // package's full itinerary, notes and inclusions to the browser, which made
      // the payload ~85% larger than necessary.
      .select(
        "id, name, slug, image, description, price, price_kes, duration, type, accommodation, meals, transport, highlights, activities, notes"
      )
      .order("name");
    if (data) {
      packages = data.filter((p) => !isPackageHidden(p.slug)).map((p) => ({
        ...p,
        name: displayPackageName(p.slug, p.name),
        image: displayPackageImage(p.slug, p.image),
        priceKES: p.price_kes,
        // Only the short keyword lists are needed on listing cards; keeping
        // them trimmed also keeps the page payload small.
        activities: Array.isArray(p.activities) ? p.activities.filter(Boolean).slice(0, 3) : [],
        highlights: Array.isArray(p.highlights) ? p.highlights.filter(Boolean).slice(0, 3) : [],
      })) as PackageCard[];
    }
  } catch {}

  return (
    <main className="min-h-screen">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", item: "/" },
          { name: "Holiday Packages", item: "/holiday-packages" },
        ]}
      />
      {/* Hero */}
      <section className="relative h-[50vh] min-h-[400px] flex items-center justify-center overflow-hidden">
        <Image
          src="/images/local/pin_6c1781159da9a07da57937cc49282cf9.jpg"
          alt="Safari experience"
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#06101C]/65 via-[#06101C]/40 to-[#06101C]/80" />
        <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
          <AnimatedSection direction="none">
            <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[#F7CE84]">Safari Packages</span>
            <h1 className="mb-5 mt-4 font-display text-4xl font-normal leading-tight text-white sm:text-5xl lg:text-6xl">
              Find a safari you&apos;ll love
            </h1>
            <p className="mx-auto max-w-2xl text-lg text-white/75">
              Browse our Kenya and Tanzania safaris, compare options easily, and ask us to tailor any trip to your dates and budget.
            </p>
          </AnimatedSection>
        </div>
      </section>

      <PackagesBrowser packages={packages} initialType={type} initialCountry={country} />
    </main>
  );
}
