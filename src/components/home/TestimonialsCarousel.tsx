"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { Quote, Star } from "lucide-react"
import useEmblaCarousel from "embla-carousel-react"
import Autoplay from "embla-carousel-autoplay"

import { TESTIMONIALS } from "@/lib/constants"
import { cn } from "@/lib/utils"
import { Reveal } from "@/components/Reveal"

export function TestimonialsCarousel() {
  // Autoplay only when the visitor has not asked for reduced motion.
  const [autoplayPlugins] = useState(() => {
    if (typeof window === "undefined") return []
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return []
    return [Autoplay({ delay: 4000, stopOnInteraction: false, stopOnMouseEnter: true })]
  })
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: "start" }, autoplayPlugins)

  const [selectedIndex, setSelectedIndex] = useState(0)
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([])

  useEffect(() => {
    if (!emblaApi) return
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setScrollSnaps(emblaApi.scrollSnapList())
    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap())
    emblaApi.on("select", onSelect)
    onSelect()
    return () => { emblaApi.off("select", onSelect) }
  }, [emblaApi])

  return (
    <section
      className="relative overflow-hidden bg-background py-24 sm:py-28"
      aria-roledescription="carousel"
      aria-label="Traveller testimonials"
    >
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal
          className="mx-auto mb-14 max-w-2xl text-center"
        >
          <span className="eyebrow">Testimonials</span>
          <h2 className="mb-4 mt-4 font-display text-3xl font-normal leading-tight text-foreground sm:text-4xl lg:text-5xl">
            Real trips. Real travellers.
          </h2>
          <p className="mx-auto max-w-xl text-base text-muted-foreground">
            Stories from travellers who came for the wildlife and left with a whole lot more.
          </p>
        </Reveal>

        <div className="relative">
          <div className="overflow-hidden" ref={emblaRef}>
            <div className="flex gap-6">
              {TESTIMONIALS.map((t) => (
                <div key={t.id} className="w-full shrink-0 sm:w-[420px] lg:w-[480px]" role="group" aria-roledescription="slide" aria-label={`${t.name} from ${t.location}`}>
                  <div className="flex h-full flex-col rounded-[1.75rem] border border-border bg-card p-8 shadow-card">
                    <Quote className="mb-4 h-8 w-8 text-accent/25" aria-hidden="true" />
                    <blockquote className="mb-6 flex-1 text-sm leading-relaxed text-muted-foreground">
                      &ldquo;{t.text}&rdquo;
                    </blockquote>
                    <div className="flex items-center gap-4 border-t border-border pt-4">
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full ring-2 ring-accent/35">
                        <Image src={t.image} alt={`Portrait of ${t.name}`} fill sizes="48px" loading="lazy" className="object-cover brightness-[1.1]" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-foreground">{t.name}</h3>
                        <p className="text-xs text-muted-foreground">{t.location}</p>
                      </div>
                      <div className="ml-auto flex items-center gap-0.5" role="img" aria-label={`${t.rating} out of 5 stars`}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={cn("h-3.5 w-3.5", i < t.rating ? "fill-accent text-accent" : "text-border")} aria-hidden="true" />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-center gap-2">
          {scrollSnaps.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => emblaApi?.scrollTo(i)}
              className={`h-2 rounded-full transition-all duration-300 ${i === selectedIndex ? "w-8 bg-primary" : "w-2 bg-border hover:bg-muted-foreground/50"}`}
              aria-label={`Show testimonial ${i + 1} of ${scrollSnaps.length}`}
              aria-current={i === selectedIndex}
            />
          ))}
        </div>
      </div>
    </section>
  )
}