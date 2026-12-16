"use client";

import { useState } from "react";
import Image from "next/image";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import AnimatedSection from "@/components/AnimatedSection";
import { FAQ_ITEMS } from "@/lib/constants";
import { PAYMENT_PLAN_FAQS } from "@/lib/payment-plans";
import { HelpCircle, Search } from "lucide-react";

const PAYMENT_FAQ_ITEMS = PAYMENT_PLAN_FAQS.map((faq, index) => ({
  id: 1000 + index,
  question: faq.q,
  answer: faq.a,
}));

const ALL_FAQ_ITEMS = [...FAQ_ITEMS, ...PAYMENT_FAQ_ITEMS];

const FAQ_CATEGORIES: Record<string, number[]> = {
  Safety: [4, 12, 15],
  Weather: [1],
  Accommodation: [6, 13],
  Transport: [7, 12, 21],
  Packing: [5],
  Payments: [9, 16, ...PAYMENT_FAQ_ITEMS.map((item) => item.id)],
  "Children & Family": [10],
  Insurance: [15],
  Cancellation: [11],
  "General": [2, 3, 8, 14, 17, 18, 19, 20, 22, 23, 24],
};

export default function FAQPage() {
  const [activeCategory, setActiveCategory] = useState("General");
  const [search, setSearch] = useState("");

  const categoryIds = FAQ_CATEGORIES[activeCategory] || [];
  let items = ALL_FAQ_ITEMS.filter((item) => categoryIds.includes(item.id));

  if (search.trim()) {
    const q = search.toLowerCase();
    items = ALL_FAQ_ITEMS.filter(
      (item) =>
        item.question.toLowerCase().includes(q) || item.answer.toLowerCase().includes(q)
    );
  }

  return (
    <main className="min-h-screen">
      {/* Hero */}
      <section className="relative h-[45vh] min-h-[380px] flex items-center justify-center overflow-hidden">
        <Image
          src="/images/local/pin_1f12bebda0ecf1699fa537f21112db28.jpg"
          alt="Wildlife in the African savanna"
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#06101C]/65 via-[#06101C]/40 to-[#06101C]/85" />
        <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
          <AnimatedSection direction="none">
            <HelpCircle className="mx-auto mb-4 size-12 text-[#F7CE84]" />
            <h1 className="mb-4 font-display text-4xl font-normal text-white sm:text-5xl lg:text-6xl">
              Frequently Asked <span className="italic text-[#F7CE84]">Questions</span>
            </h1>
            <p className="mx-auto max-w-xl text-lg text-white/65">
              Everything you need to know about planning your East African safari and travel experience.
            </p>
          </AnimatedSection>
        </div>
      </section>

      <section className="py-16 px-6">
        <div className="max-w-4xl mx-auto">
          {/* Search */}
          <AnimatedSection>
            <div className="relative mb-8">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search questions..."
                className="h-12 w-full rounded-full border border-input bg-card pl-12 pr-4 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-accent focus:ring-3 focus:ring-accent/20"
                aria-label="Search frequently asked questions"
              />
            </div>
          </AnimatedSection>

          {/* Category Tabs */}
          <AnimatedSection>
            <div className="flex flex-wrap gap-2 mb-10" role="group" aria-label="Filter questions by category">
              {Object.keys(FAQ_CATEGORIES).map((cat) => {
                const isActive = activeCategory === cat && !search;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => { setActiveCategory(cat); setSearch(""); }}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      isActive
                        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                        : "bg-muted text-muted-foreground hover:bg-muted/80"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </AnimatedSection>

          {/* Accordion */}
          <AnimatedSection>
            <h2 className="sr-only">Frequently asked questions</h2>
            <p className="sr-only" role="status" aria-live="polite">
              {search.trim()
                ? `${items.length} ${items.length === 1 ? "question" : "questions"} match your search`
                : `${items.length} ${items.length === 1 ? "question" : "questions"} in ${activeCategory}`}
            </p>
            {items.length > 0 ? (
              <Accordion className="rounded-2xl bg-card p-2 ring-1 ring-border">
                {items.map((item) => (
                  <AccordionItem key={item.id} value={`faq-${item.id}`} className="border-b border-border/50 last:border-0">
                    <AccordionTrigger className="px-4 py-4 text-left text-foreground hover:no-underline hover:text-accent">
                      {item.question}
                    </AccordionTrigger>
                    <AccordionContent className="px-4 pb-4">
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {item.answer}
                      </p>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            ) : (
              <div className="rounded-2xl bg-card py-16 text-center ring-1 ring-border">
                <HelpCircle className="size-10 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-muted-foreground">
                  No questions found. Try a different search term or category.
                </p>
              </div>
            )}
          </AnimatedSection>

          {/* Full, crawlable answer list — accordion panels are not rendered
              until a visitor opens them, so this keeps all answers in the HTML. */}
          <AnimatedSection>
            <div className="mt-16">
              <h2 className="font-display text-2xl font-normal text-foreground mb-2">
                All safari questions, answered
              </h2>
              <p className="mb-6 text-sm leading-relaxed text-muted-foreground">
                A complete list of the questions travellers ask us most often,
                from visas and vaccination advice to food, tipping and what to
                pack for a Kenya or Tanzania safari.
              </p>
              <div className="space-y-2">
                {ALL_FAQ_ITEMS.map((item) => (
                  <details
                    key={item.id}
                    className="group rounded-xl bg-card p-4 ring-1 ring-border"
                  >
                    <summary className="cursor-pointer list-none text-sm font-medium text-foreground marker:content-none">
                      {item.question}
                    </summary>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                      {item.answer}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </AnimatedSection>

          {/* Contact CTA */}
          <AnimatedSection>
            <div className="mt-16 rounded-2xl bg-secondary/50 p-10 text-center ring-1 ring-border">
              <h2 className="mb-3 font-display text-2xl font-normal text-foreground">
                Still Have Questions?
              </h2>
              <p className="mx-auto mb-6 max-w-md text-muted-foreground">
                Our travel experts are ready to help. Get in touch and we&apos;ll answer
                any questions about your safari.
              </p>
              <a
                href="/contact"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Contact Us
              </a>
            </div>
          </AnimatedSection>
        </div>
      </section>
    </main>
  );
}
