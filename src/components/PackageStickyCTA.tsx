"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { MessageCircle, ArrowRight } from "lucide-react";
import { PLAN_SAFARI_ROUTE, whatsappPackageLink } from "@/lib/constants";

export default function PackageStickyCTA({
  name,
  price,
  priceKES,
  noun,
  fromPrice,
  seasonLabel,
}: {
  name: string;
  price?: number | null;
  priceKES?: number | null;
  noun: string;
  fromPrice?: number | null;
  seasonLabel?: string | null;
}) {
  void price;
  void priceKES;
  void fromPrice;
  void seasonLabel;
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50 bg-background/96 backdrop-blur-lg border-t border-border p-3 lg:hidden transition-transform duration-300"
      style={{ transform: show ? "translateY(0)" : "translateY(110%)" }}
      aria-hidden={!show}
    >
      <div className="mx-auto max-w-7xl flex items-center gap-2">
        <div className="min-w-0 flex-1 pr-1">
          <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Interested in this {noun.toLowerCase()}?</p>
          <p className="text-sm font-medium text-foreground truncate">Get a friendly quote for your dates</p>
        </div>
        <a
          href={whatsappPackageLink(name)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg"
          aria-label="Chat on WhatsApp"
        >
          <MessageCircle className="size-5" />
        </a>
        <Link
          prefetch={false}
          href={PLAN_SAFARI_ROUTE}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full gradient-primary px-5 text-white text-sm font-semibold shadow-lg"
        >
          Get quote <ArrowRight className="size-4" />
        </Link>
      </div>
    </div>
  );
}
