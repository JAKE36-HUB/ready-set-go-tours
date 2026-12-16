"use client";

import { useId, useState } from "react";
import { Check, ChevronDown, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";

const DEFAULT_HIGHLIGHT_COUNT = 4;

export function CollapsibleHighlights({ highlights }: { highlights: string[] }) {
  const [expanded, setExpanded] = useState(false);
  const listId = useId();

  if (!highlights || highlights.length === 0) return null;

  const canCollapse = highlights.length > DEFAULT_HIGHLIGHT_COUNT;
  const shown = expanded || !canCollapse ? highlights : highlights.slice(0, DEFAULT_HIGHLIGHT_COUNT);

  return (
    <div>
      <div id={listId} className="grid sm:grid-cols-2 gap-3">
        {shown.map((h) => (
          <div
            key={h}
            className="group/highlight relative flex items-start gap-3 overflow-hidden rounded-2xl border border-accent/30 bg-gradient-to-br from-accent/[0.12] via-card to-card p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/60 hover:shadow-md"
          >
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-accent to-primary"
            />
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent/20 text-primary ring-1 ring-accent/35 transition-colors duration-300 group-hover/highlight:bg-accent/30">
              <Sparkles className="size-4" />
            </span>
            <span className="pt-1 text-sm font-semibold leading-snug text-foreground">{h}</span>
          </div>
        ))}
      </div>

      {canCollapse ? (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          aria-controls={listId}
          className="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-semibold text-foreground transition hover:border-primary/40 hover:bg-primary/[0.04]"
        >
          {expanded ? "Show fewer highlights" : `Show all ${highlights.length} highlights`}
          <ChevronDown
            className={cn("size-4 transition-transform duration-200", expanded && "rotate-180")}
            aria-hidden="true"
          />
        </button>
      ) : null}
    </div>
  );
}

export function CollapsibleCheckList({
  items,
  variant,
  initialCount = 5,
}: {
  items: string[];
  variant: "included" | "excluded";
  initialCount?: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const listId = useId();

  if (!items || items.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        {variant === "included" ? "Included items will be confirmed in your tailored quote." : "Nothing excluded for this trip."}
      </p>
    );
  }

  const canCollapse = items.length > initialCount;
  const shown = expanded || !canCollapse ? items : items.slice(0, initialCount);
  const noun = variant === "included" ? "included" : "not included";

  return (
    <div>
      <ul id={listId} className="space-y-3">
        {shown.map((item) => (
          <li key={item} className="flex items-start gap-3 text-sm text-muted-foreground">
            {variant === "included" ? (
              <Check className="size-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <X className="mt-0.5 size-4 shrink-0 text-muted-foreground/60" aria-hidden="true" />
            )}
            {item}
          </li>
        ))}
      </ul>

      {canCollapse ? (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          aria-controls={listId}
          className="mt-4 inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-border bg-background px-3.5 text-xs font-semibold text-foreground transition hover:border-primary/40 hover:bg-primary/[0.04]"
        >
          {expanded ? "Show fewer" : `Show all ${items.length} ${noun}`}
          <ChevronDown
            className={cn("size-3.5 transition-transform duration-200", expanded && "rotate-180")}
            aria-hidden="true"
          />
        </button>
      ) : null}
    </div>
  );
}
