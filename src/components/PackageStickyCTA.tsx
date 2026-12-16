"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { MessageCircle, ArrowRight } from "lucide-react";
import { PLAN_SAFARI_ROUTE, whatsappPackageLink } from "@/lib/constants";
import { useFloatingDock } from "@/lib/use-floating-dock";

function formatUsd(value: number): string {
  return `$${Math.round(value).toLocaleString("en-US")}`;
}

export default function PackageStickyCTA({
  name,
  slug,
  price,
  priceKES,
  noun,
  fromPrice,
  seasonLabel,
}: {
  name: string;
  slug?: string;
  price?: number | null;
  priceKES?: number | null;
  noun: string;
  fromPrice?: number | null;
  seasonLabel?: string | null;
}) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useFloatingDock("package", show);

  const rawPrice = fromPrice ?? price;
  const displayPrice = typeof rawPrice === "number" && Number.isFinite(rawPrice) && rawPrice > 0
    ? formatUsd(rawPrice)
    : null;
  const hasKes = typeof priceKES === "number" && Number.isFinite(priceKES) && priceKES > 0;
  const planHref = slug
    ? `${PLAN_SAFARI_ROUTE}?package=${encodeURIComponent(slug)}&trip=${encodeURIComponent(name)}`
    : PLAN_SAFARI_ROUTE;

  return (
    <div
      className="floating-mobile-dock fixed bottom-0 left-0 right-0 z-50 bg-background/96 backdrop-blur-lg border-t border-border px-3 pt-3 lg:hidden transition-transform duration-300"
      style={{
        paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))",
        transform: show ? "translateY(0)" : "translateY(110%)",
      }}
      aria-label={`Booking actions for ${name}`}
      aria-hidden={!show}
      inert={!show}
    >
      <div className="mx-auto max-w-7xl flex items-center gap-2">
        <div className="min-w-0 flex-1 pr-1">
          {displayPrice ? (
            <>
              <p className="flex items-baseline gap-1 text-foreground">
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  From
                </span>
                <span className="text-lg font-semibold leading-none text-primary">{displayPrice}</span>
                <span className="text-[11px] text-muted-foreground">/person</span>
              </p>
              <p className="mt-1 truncate text-[11px] text-muted-foreground">
                {seasonLabel ? `${seasonLabel} · ` : ""}Tailored quote for your dates
                {hasKes ? ` · KES ${Math.round(priceKES!).toLocaleString("en-US")}` : ""}
              </p>
            </>
          ) : (
            <>
              <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                Interested in this {noun.toLowerCase()}?
              </p>
              <p className="truncate text-sm font-medium text-foreground">
                Get a friendly tailored quote for your dates
              </p>
            </>
          )}
        </div>
        <a
          href={whatsappPackageLink(name)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg"
          aria-label={`Ask about ${name} on WhatsApp`}
        >
          <MessageCircle className="size-5" />
        </a>
        <Link
          prefetch={false}
          href={planHref}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full gradient-primary px-5 text-sm font-semibold text-white shadow-lg"
        >
          Get quote <ArrowRight className="size-4" />
        </Link>
      </div>
    </div>
  );
}
