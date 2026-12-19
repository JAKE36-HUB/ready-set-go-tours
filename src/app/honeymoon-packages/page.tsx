import Image from "next/image";
import Link from "next/link";
import { Heart, Quote, Star, Shield, Gift, MessageCircle, ArrowRight } from "lucide-react";
import { BreadcrumbJsonLd, FaqJsonLd } from "@/components/JsonLd";
import { PLAN_SAFARI_ROUTE, whatsappLink } from "@/lib/constants";
import { getSupabase } from "@/lib/supabase";
import AnimatedSection from "@/components/AnimatedSection";
import HoneymoonGrid, { type HoneymoonCard } from "@/components/HoneymoonGrid";

export const revalidate = 3600;

const HONEYMOON_FAQS = [
  {
    q: "Where can I find honeymoon safari packages with private villas, romantic extras and spa services?",
    a: "We build them to order. Every honeymoon package on this page is private and tailor-made, and we regularly add private beach villas with pools, candlelit dinners on the sand, couples' spa treatments, champagne on arrival, rose-petal turndowns and room upgrades. Our 7-day Zanzibar Honeymoon Paradise is a private-villa escape, the 14-day Tanzania Safari & Zanzibar Honeymoon combines luxury Serengeti camps with a Zanzibar beach villa, and Kenya's Diani Beach honeymoon can include a private villa or resort suite. Tell us which extras matter to you and we will confirm what each property can provide in your written quote.",
  },
  {
    q: "How much do honeymoon safari packages cost?",
    a: "Costs depend on the destination, season, accommodation level and trip length. As an indicative guide, a 7-day private-villa Zanzibar honeymoon typically starts from around US$2,500–4,500 per person outside peak season, while a 14-day luxury Tanzania safari and Zanzibar honeymoon starts from around US$6,000–10,000 per person. Peak dates such as Christmas, New Year and July–August cost more. Send us your dates and budget for a personal quote.",
  },
  {
    q: "What is the best honeymoon destination in East Africa?",
    a: "It depends on the balance you want. Zanzibar and Diani Beach are best for a beach-first honeymoon with private villas and spa time. The Serengeti and Ngorongoro Crater in Tanzania and the Masai Mara in Kenya suit couples who want Big Five game drives and luxury tented camps. Many couples combine both: a week on safari followed by a week on the coast.",
  },
  {
    q: "When is the best time to go on a safari and beach honeymoon?",
    a: "June to October and January to February are the best months overall, combining dry safari weather with sunny beach days in Zanzibar and Diani. July to October is busiest and best for the Great Migration, while January to February brings calving season and fewer crowds. March to May offers lower rates and lush scenery with some rain.",
  },
  {
    q: "Can we combine a Kenya safari with a Zanzibar honeymoon?",
    a: "Yes. Combine the Masai Mara, Amboseli or Diani Beach with a Zanzibar beach stay — scheduled flights connect Nairobi and Mombasa with Zanzibar. We arrange flights, transfers, camps and beach accommodation as one itinerary, and our 12-day Kenya/Tanzania combo can be extended with Zanzibar nights.",
  },
];

export default async function HoneymoonPage() {
  let packages: HoneymoonCard[] = [];
  try {
    const { data } = await getSupabase()
      .from("honeymoon_packages")
      .select("*")
      .order("name");
    if (data) {
      packages = data.map((p: Record<string, unknown>) => ({
        ...p,
        priceKES: p.price_kes,
        priceBasis: p.price_basis === "person" ? "person" : "couple",
      })) as HoneymoonCard[];
    }
  } catch {}

  return (
    <main className="min-h-screen">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", item: "/" },
          { name: "Tours", item: "/holiday-packages" },
          { name: "Honeymoon Packages", item: "/honeymoon-packages" },
        ]}
      />
      {/* Hero */}
      <section className="relative h-[55vh] min-h-[420px] flex items-center justify-center overflow-hidden">
        <Image
          src="/images/local/pin_18e88ff822350751cb10a878ba3edc71.jpg"
          alt="Couple on dock overlooking overwater bungalows"
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#06101C]/65 via-[#06101C]/40 to-[#06101C]/80" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#06101C]/45 via-transparent to-[#06101C]/45" />

        <div className="relative z-10 mx-auto max-w-3xl px-6 text-center">
          <AnimatedSection>
            <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[#F7CE84]">Honeymoons</span>
            <h1 className="mb-5 mt-4 font-display text-4xl font-normal leading-tight text-white sm:text-5xl lg:text-6xl">
              Travel as a couple.{" "}
              <span className="block italic text-[#F7CE84]">
                Not as tourists.
              </span>
            </h1>
            <p className="mx-auto max-w-xl text-lg text-white/60">
              Handcrafted romantic escapes across East Africa. From private safari adventures to
              secluded beachfront villas — your dream honeymoon begins here.
            </p>
          </AnimatedSection>
        </div>
      </section>

      <h2 className="sr-only">Honeymoon safari and beach packages</h2>
      <HoneymoonGrid packages={packages} />

      {/* Why Honeymoon With Us */}
      <section className="bg-secondary/40 px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <AnimatedSection>
            <h2 className="mb-4 text-center font-display text-3xl font-normal text-foreground sm:text-4xl">
              Why couple up for your{" "}
              <span className="italic text-accent">Honeymoon</span>{" "}
              with us
            </h2>
            <p className="text-muted-foreground text-center max-w-2xl mx-auto mb-14">
              We believe your honeymoon should be as unique as your love story. Every detail is crafted
              with romance in mind.
            </p>
          </AnimatedSection>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: Heart, title: "Romance Curated", desc: "Every package is designed by experts who understand the art of romance." },
              { icon: Shield, title: "Private & Exclusive", desc: "Private vehicles, private tables, private moments — just the two of you." },
              { icon: Gift, title: "Surprise Touches", desc: "Champagne on arrival, rose petal turndowns, and other thoughtful extras." },
              { icon: Star, title: "Flexible Planning", desc: "Customize every detail from accommodation to activities. Your honeymoon, your way." },
            ].map((item) => (
              <AnimatedSection key={item.title}>
                <div className="rounded-2xl bg-card p-6 text-center ring-1 ring-border">
                  <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-accent/10">
                    <item.icon className="size-6 text-accent" />
                  </div>
                  <h3 className="mb-2 font-semibold text-foreground">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonial */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <AnimatedSection>
            <div className="relative rounded-3xl bg-secondary/60 p-10 text-center ring-1 ring-border">
              <Quote className="mx-auto mb-6 size-10 text-accent/40" />
              <blockquote className="mb-6 font-display text-xl font-normal italic leading-relaxed text-foreground sm:text-2xl">
                &ldquo;Our honeymoon in Kenya was absolutely perfect. Every detail was thought of —
                from the champagne sundowner in the Mara to the private dinner on the beach in Diani.
                We will treasure these memories forever.&rdquo;
              </blockquote>
              <p className="font-semibold text-foreground">James & Emily Chen</p>
              <p className="text-sm text-muted-foreground">Honeymoon Safari & Beach, 2025</p>
            </div>
          </AnimatedSection>
        </div>
      </section>

      <FaqJsonLd faqs={HONEYMOON_FAQS} />

      {/* Honeymoon FAQ & guides */}
      <section className="px-6 pb-20">
        <div className="mx-auto max-w-4xl">
          <AnimatedSection>
            <h2 className="mb-3 text-center font-display text-3xl font-normal text-foreground sm:text-4xl">
              Honeymoon Safari <span className="italic text-accent">Questions</span>
            </h2>
            <p className="mx-auto mb-10 max-w-2xl text-center text-muted-foreground">
              Private villas, romantic extras, spa services and the best time to travel — answered by our
              safari specialists.
            </p>
          </AnimatedSection>
          <div className="space-y-3">
            {HONEYMOON_FAQS.map((faq) => (
              <details
                key={faq.q}
                className="group rounded-2xl bg-card p-5 ring-1 ring-border open:shadow-md"
              >
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-semibold text-foreground">
                  <span>{faq.q}</span>
                  <span className="mt-0.5 shrink-0 text-accent transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{faq.a}</p>
              </details>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {[
              { href: "/honeymoon-packages/zanzibar-honeymoon", label: "Zanzibar Honeymoon" },
              { href: "/honeymoon-packages/tanzania-safari-zanzibar", label: "Tanzania Safari & Zanzibar" },
              { href: "/honeymoon-packages/diani-beach-honeymoon", label: "Diani Beach Honeymoon" },
              { href: "/travel-guide/zanzibar-travel-guide", label: "Zanzibar Travel Guide" },
              { href: "/travel-guide/diani-beach-guide", label: "Diani Beach Guide" },
              { href: "/beach-holidays", label: "All Beach Holidays" },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="inline-flex items-center gap-1.5 rounded-full bg-card px-4 py-2 text-sm font-medium text-foreground ring-1 ring-border transition-colors hover:text-accent"
              >
                {link.label} <ArrowRight className="size-3.5" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="pb-20 px-6">
        <div className="max-w-4xl mx-auto">
          <AnimatedSection>
            <div className="rounded-3xl bg-[#06101C] p-10 text-center text-white ring-1 ring-white/10">
              <Heart className="mx-auto mb-4 size-10 text-accent" />
              <h2 className="mb-3 font-display text-2xl font-normal">Ready to Plan Your Romantic Escape?</h2>
              <p className="mx-auto mb-6 max-w-md text-white/60">
                Tell us your dates and we&apos;ll shape the rest — candlelit dinners, sunrise drives and a beach to melt into.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4">
                <Link
                  href={PLAN_SAFARI_ROUTE}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-accent px-6 text-sm font-semibold text-white transition-all hover:bg-accent/90"
                >
                  Design Our Honeymoon <ArrowRight className="size-4" />
                </Link>
                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white/10 px-6 text-sm font-medium text-white ring-1 ring-white/20 transition-all hover:bg-white/20"
                >
                  <MessageCircle className="size-4" />
                  WhatsApp a Safari Expert
                </a>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>
    </main>
  );
}
