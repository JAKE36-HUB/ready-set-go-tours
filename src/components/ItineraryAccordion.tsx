"use client";

import { useState } from "react";
import { Utensils, Hotel, Compass, Sparkles, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ItineraryDay } from "@/lib/tour";

export default function ItineraryAccordion({
  itinerary,
}: {
  itinerary: ItineraryDay[];
}) {
  const days = itinerary.filter(
    (d) => d.title || d.description || (d.activities && d.activities.length)
  );
  const [open, setOpen] = useState<number | null>(0);

  if (days.length === 0) return null;

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary mb-3">Your trip plan</p>
      <h2 className="font-display text-2xl sm:text-3xl font-medium text-foreground mb-2">
        Day-by-day itinerary
      </h2>
      <p className="text-muted-foreground mb-6">
        Here&apos;s what a typical trip looks like. Tap a day to see the details. We can adjust this plan to match your pace and interests.
      </p>

      <div className="space-y-3">
        {days.map((d, i) => {
          const isOpen = open === i;
          return (
            <div
              key={i}
              className="rounded-2xl bg-card ring-1 ring-foreground/10 overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-muted/30"
                aria-expanded={isOpen}
              >
                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-bold transition-colors",
                    isOpen ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  )}
                >
                  {d.day}
                </span>
                <div className="min-w-0 flex-1">
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    Day {d.day}
                  </span>
                  <span className="block font-medium text-foreground leading-snug">
                    {d.title || `Day ${d.day}`}
                  </span>
                </div>
                <ChevronDown
                  className={cn(
                    "size-5 shrink-0 text-muted-foreground transition-transform duration-200",
                    isOpen && "rotate-180"
                  )}
                />
              </button>

              <div
                className={cn(
                  "grid transition-[grid-template-rows] duration-200 ease-out",
                  isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                )}
              >
                <div className="overflow-hidden">
                  <div className="px-5 pb-5 pt-1 pl-[4.75rem]">
                    {d.description && (
                      <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                        {d.description}
                      </p>
                    )}

                    {d.activities && d.activities.length > 0 && (
                      <div className="mb-4">
                        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                          <Compass className="size-3.5" /> What you&apos;ll do
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {d.activities.map((a) => (
                            <span
                              key={a}
                              className="inline-flex items-center gap-1 text-xs bg-muted/60 ring-1 ring-foreground/5 text-foreground px-2.5 py-1 rounded-full"
                            >
                              {a}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {(d.meals || d.accommodation) && (
                      <div className="flex flex-wrap gap-x-5 gap-y-2 pt-3 border-t border-border text-sm text-muted-foreground">
                        {d.meals && (
                          <span className="inline-flex items-center gap-1.5">
                            <Utensils className="size-3.5 text-primary" /> Meals: {d.meals}
                          </span>
                        )}
                        {d.accommodation && (
                          <span className="inline-flex items-center gap-1.5">
                            <Hotel className="size-3.5 text-primary" /> Stay: {d.accommodation}
                          </span>
                        )}
                      </div>
                    )}

                    {d.optionalActivities && d.optionalActivities.length > 0 && (
                      <div className="mt-4 rounded-xl bg-muted/40 ring-1 ring-foreground/5 px-4 py-3">
                        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                          <Sparkles className="size-3.5" /> Optional extras
                        </p>
                        <ul className="space-y-1.5">
                          {d.optionalActivities.map((o) => (
                            <li key={o} className="text-xs text-muted-foreground leading-relaxed">
                              {o}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
