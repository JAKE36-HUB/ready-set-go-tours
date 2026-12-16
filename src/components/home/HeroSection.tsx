"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, MessageCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import { PLAN_SAFARI_ROUTE, whatsappLink } from "@/lib/constants"

const HERO_IMAGES = [
  { src: "/images/local/pin_212b2433f246414a170ec177d76168f2.jpg", alt: "Safari landscape in Kenya and Tanzania at golden hour" },
  { src: "/images/local/pin_1156825aa06be3206b2a1454ada4af1b.jpg", alt: "Wildlife and open savannah on an East African safari" },
  { src: "/images/local/pin_9866ec45a7a8400d3fdc9e0642ff1e99.jpg", alt: "Acacia-dotted plains on a tailor-made Kenya or Tanzania safari" },
]

const SLIDE_DURATION = 7000

export function HeroSection() {
  const [currentImage, setCurrentImage] = useState(0)
  const [paused, setPaused] = useState(false)
  const [reduceMotion, setReduceMotion] = useState(false)

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setReduceMotion(media.matches)
    update()
    media.addEventListener("change", update)
    return () => media.removeEventListener("change", update)
  }, [])

  useEffect(() => {
    if (paused || reduceMotion) return
    const timer = setTimeout(() => {
      setCurrentImage((prev) => (prev + 1) % HERO_IMAGES.length)
    }, SLIDE_DURATION)
    return () => clearTimeout(timer)
  }, [paused, reduceMotion, currentImage])

  const whatsappUrl = whatsappLink()

  return (
    <section
      className="relative flex min-h-[600px] h-[100svh] items-end overflow-hidden bg-[#06101C] sm:min-h-[680px] sm:items-center"
      aria-label="Ready Set Go Safaris introduction"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="absolute inset-0 scale-[1.06]">
        <Image
          key={HERO_IMAGES[currentImage].src}
          src={HERO_IMAGES[currentImage].src}
          alt={HERO_IMAGES[currentImage].alt}
          fill
          sizes="100vw"
          className="hero-slide-image object-cover scale-105 brightness-[0.82] contrast-[1.04]"
          priority={currentImage === 0}
          fetchPriority={currentImage === 0 ? "high" : "auto"}
          loading={currentImage === 0 ? "eager" : "lazy"}
        />
      </div>

      <div className="absolute inset-0 hero-overlay" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#06101C]/85 via-[#06101C]/30 to-transparent" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_18%,rgba(248,197,102,0.16),transparent_42%)]" />

      <div className="relative z-10 w-full pb-24 pt-28 sm:pb-32 sm:pt-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="hero-rise hero-rise-1 mb-6 flex items-center gap-3 sm:mb-7">
              <span className="h-px w-10 bg-[#F8C566]" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-white/70 sm:text-[11px]">
                Private safaris · Kenya &amp; Tanzania
              </span>
            </div>

            <h1 className="hero-rise hero-rise-2 font-display text-[clamp(3rem,9vw,7.5rem)] font-normal leading-[0.94] tracking-[-0.035em] text-white sm:leading-[0.92]">
              Wild by nature.
              <span className="mt-1 block italic text-[#F7CE84]">Yours by design.</span>
            </h1>

            <p className="hero-rise hero-rise-3 mt-6 max-w-xl text-base leading-relaxed text-white/70 sm:mt-7 sm:text-lg">
              Tailor-made journeys through Kenya and Tanzania – designed around your pace, your people
              and the moments you&apos;ll remember.
            </p>

            <div className="hero-rise hero-rise-4 mt-8 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap">
              <Link href={PLAN_SAFARI_ROUTE} className="w-full sm:w-auto">
                <Button className="h-14 w-full rounded-full bg-[#F8D79A] px-8 text-base font-semibold text-[#0B2A4A] shadow-none hover:bg-[#FFB627] sm:w-auto">
                  Plan My Safari
                  <ArrowRight className="ml-2 size-4" aria-hidden="true" />
                </Button>
              </Link>
              <Button
                variant="outline"
                onClick={() => window.open(whatsappUrl, "_blank", "noopener,noreferrer")}
                className="h-14 w-full rounded-full border-white/25 bg-white/5 px-7 text-base font-medium text-white backdrop-blur-md hover:border-white/45 hover:bg-white/10 hover:text-white sm:w-auto"
              >
                <MessageCircle className="mr-2 size-4" aria-hidden="true" />
                WhatsApp an expert
              </Button>
            </div>

            <div className="hero-fade mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] font-medium uppercase tracking-[0.16em] text-white/50 sm:mt-10 sm:gap-x-5 sm:text-[11px] sm:tracking-[0.18em]">
              <span>Tailor-made itineraries</span>
              <span className="hidden h-1 w-1 rounded-full bg-white/25 sm:block" />
              <span>Local safari guides</span>
              <span className="hidden h-1 w-1 rounded-full bg-white/25 sm:block" />
              <span>Reply within 24 hours</span>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-6 left-0 right-0 z-20 sm:bottom-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5" role="group" aria-label="Choose hero image">
            {HERO_IMAGES.map((img, i) => (
              <button
                key={img.src}
                type="button"
                onClick={() => setCurrentImage(i)}
                aria-label={`Show slide ${i + 1} of ${HERO_IMAGES.length}: ${img.alt}`}
                aria-current={i === currentImage}
                className={`h-[3px] overflow-hidden rounded-full transition-all duration-300 ${
                  i === currentImage ? "w-16 bg-white/20" : "w-8 bg-white/20 hover:bg-white/35"
                }`}
              >
                {i === currentImage && (
                  <span
                    key={currentImage}
                    className="hero-progress block h-full rounded-full bg-[#F7CE84]"
                    style={{
                      animationDuration: `${SLIDE_DURATION}ms`,
                      animationPlayState: paused || reduceMotion ? "paused" : "running",
                    }}
                  />
                )}
              </button>
            ))}
          </div>
          <div className="hidden items-center gap-3 text-[10px] uppercase tracking-[0.28em] text-white/40 lg:flex">
            <span>Scroll to explore</span>
            <span className="h-px w-12 bg-white/25" />
          </div>
        </div>
      </div>
    </section>
  )
}
