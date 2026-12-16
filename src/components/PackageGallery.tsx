"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";

/**
 * Package hero photo with an accessible lightbox. Most packages currently have
 * one image, so the single-photo case still gets a full-screen view; if a
 * package record includes extra real images (images / gallery / image_urls),
 * they are shown as a swipeable gallery with previous/next controls.
 */
export default function PackageGallery({
  images,
  alt,
  priority = false,
}: {
  images: string[];
  alt: string;
  priority?: boolean;
}) {
  const items = images.filter(Boolean);
  const count = Math.max(items.length, 1);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const safeIndex = Math.min(index, count - 1);
  const multi = items.length > 1;

  const goNext = useCallback(() => {
    if (count > 1) setIndex((i) => (i + 1) % count);
  }, [count]);

  const goPrev = useCallback(() => {
    if (count > 1) setIndex((i) => (i - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    const trigger = triggerRef.current;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrev();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      trigger?.focus();
    };
  }, [open, goNext, goPrev]);

  if (items.length === 0) return null;

  const photoAlt = `${alt} — safari photo ${safeIndex + 1}${multi ? ` of ${items.length}` : ""}`;

  return (
    <>
      <div className="absolute inset-0">
        <Image
          key={items[safeIndex]}
          src={items[safeIndex]}
          alt={photoAlt}
          fill
          priority={priority && safeIndex === 0}
          fetchPriority={priority && safeIndex === 0 ? "high" : "auto"}
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/10" />
      </div>

      {multi ? (
        <div className="absolute inset-x-0 top-1/2 z-20 flex -translate-y-1/2 justify-between px-3 sm:px-5">
          <button
            type="button"
            onClick={goPrev}
            className="inline-flex size-10 items-center justify-center rounded-full bg-black/45 text-white ring-1 ring-white/25 backdrop-blur transition hover:bg-black/65"
            aria-label="Previous photo"
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            type="button"
            onClick={goNext}
            className="inline-flex size-10 items-center justify-center rounded-full bg-black/45 text-white ring-1 ring-white/25 backdrop-blur transition hover:bg-black/65"
            aria-label="Next photo"
          >
            <ChevronRight className="size-5" />
          </button>
        </div>
      ) : null}

      <div className="absolute right-4 top-24 z-20 flex items-center gap-2 sm:right-6 sm:top-28">
        {multi ? (
          <span className="rounded-full bg-black/50 px-3 py-1.5 text-xs font-medium text-white ring-1 ring-white/20 backdrop-blur">
            {safeIndex + 1} / {items.length}
          </span>
        ) : null}
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-black/50 px-3.5 text-xs font-semibold text-white ring-1 ring-white/25 backdrop-blur transition hover:bg-black/70"
          aria-label={multi ? `Open photo gallery (${items.length} photos)` : "View photo larger"}
        >
          <Expand className="size-4" aria-hidden="true" />
          {multi ? "View gallery" : "View photo"}
        </button>
      </div>

      {open ? (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={`${alt} photo gallery`}
          onClick={() => setOpen(false)}
        >
          <button
            ref={closeRef}
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              setOpen(false);
            }}
            className="absolute right-4 top-4 z-[110] inline-flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
            aria-label="Close photo gallery"
          >
            <X className="size-5" />
          </button>

          {multi ? (
            <>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  goPrev();
                }}
                className="absolute left-3 top-1/2 z-[110] inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 sm:left-6"
                aria-label="Previous photo"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  goNext();
                }}
                className="absolute right-3 top-1/2 z-[110] inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 sm:right-6"
                aria-label="Next photo"
              >
                <ChevronRight className="size-5" />
              </button>
            </>
          ) : null}

          <div
            className="relative h-[78vh] w-full max-w-6xl"
            onClick={(event) => event.stopPropagation()}
          >
            <Image
              key={items[safeIndex]}
              src={items[safeIndex]}
              alt={photoAlt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 1152px"
              className="object-contain"
            />
          </div>

          <p className="pointer-events-none absolute bottom-5 left-0 right-0 px-4 text-center text-xs text-white/75">
            {alt}
            {multi ? ` · ${safeIndex + 1} of ${items.length}` : ""}
          </p>
        </div>
      ) : null}
    </>
  );
}
