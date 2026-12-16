"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Phone, Mail, MapPin, Clock, ArrowRight, Heart, ChevronRight, ShieldCheck, MessageCircle, Snowflake } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { COMPANY, NAV_ITEMS, SOCIAL_LINKS, CONTACT_INFO, PLAN_SAFARI_ROUTE, PESAPAL_PAYMENT_URL, whatsappLink } from "@/lib/constants"
import { HOLIDAY_THEME_ENABLED } from "@/lib/holiday"
import { FOOTER_GUIDE_LINKS } from "@/lib/footerLinks"
import { LOGO_CREDENTIALS } from "@/lib/trustCredentials"
import { getClientSessionId } from "@/lib/session"

type FooterLink = { label: string; href: string; external?: boolean }

const footerColumns: { title: string; links: FooterLink[] }[] = [
  {
    title: "Quick Links",
    links: [...NAV_ITEMS.map((item) => ({ label: item.label, href: item.href }))],
  },
  {
    title: "Popular Safaris",
    links: [
      { label: "All Safaris", href: "/holiday-packages" },
      { label: "Kenya safaris", href: "/holiday-packages?country=kenya" },
      { label: "Tanzania safaris", href: "/holiday-packages?country=tanzania" },
      { label: "Kenya & Tanzania", href: "/holiday-packages?country=kenya-tanzania" },
      { label: "Group safaris", href: "/holiday-packages?type=group" },
      { label: "Private safaris", href: "/holiday-packages?type=safari" },
      { label: "Honeymoon packages", href: "/honeymoon-packages" },
      { label: "Safari deals", href: "/deals" },
    ],
  },
  {
    title: "Travel Resources",
    links: [
      ...FOOTER_GUIDE_LINKS,
      { label: "Lipa Mdogo Mdogo (Instalments)", href: "/lipa-mdogo-mdogo" },
      { label: "Pay with Pesapal", href: PESAPAL_PAYMENT_URL, external: true },
      { label: "All Travel Guides", href: "/travel-guide" },
      { label: "FAQ", href: "/faq" },
    ],
  },
]

export function Footer() {
  const [email, setEmail] = useState("")
  const [subscribed, setSubscribed] = useState(false)

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (email) {
      setSubscribed(true)
      setEmail("")
      setTimeout(() => setSubscribed(false), 3000)
      fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "newsletter",
          email,
          page: typeof window !== "undefined" ? window.location.pathname : "",
          session_id: getClientSessionId(),
        }),
      }).catch(() => {})
    }
  }

  const whatsappUrl = whatsappLink()

  return (
    <footer className="relative overflow-hidden bg-[#06101C] text-white/70">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/4 top-0 h-96 w-96 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pb-8 pt-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="space-y-6 lg:col-span-4">
            <Link href="/" className="group flex items-center gap-2.5">
              <Image
                src="/logo.png"
                alt="Ready Set Go Safaris"
                width={240}
                height={114}
                className="h-16 w-auto object-contain brightness-0 invert"
                loading="lazy"
              />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-white/55">
              {COMPANY.description}
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href={PLAN_SAFARI_ROUTE}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#F8D79A] px-5 py-3 text-sm font-semibold text-[#0B2A4A] transition-all duration-300 hover:bg-[#FFB627]"
              >
                Plan My Safari
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition-all duration-300 hover:border-white/25 hover:bg-white/10"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp an Expert
              </a>
            </div>
            <div className="flex items-center gap-3">
              {SOCIAL_LINKS.filter((social) => social.name !== "twitter").map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/55 transition-all duration-200 hover:border-accent hover:bg-accent hover:text-white"
                  aria-label={social.name}
                >
                  <SocialIcon name={social.icon} />
                </a>
              ))}
            </div>
            {LOGO_CREDENTIALS.length > 0 ? (
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-white/35">
                  Find Us On
                </p>
                <ul className="flex flex-wrap gap-2">
                  {LOGO_CREDENTIALS.map((credential) => (
                    <li key={credential.id}>
                      <a
                        href={credential.url}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="flex h-11 items-center justify-center rounded-xl border border-white/10 bg-white px-3 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md hover:opacity-90"
                        aria-label={`${credential.name} (opens in a new tab)`}
                      >
                        <Image
                          src={credential.logo.src}
                          alt={credential.name}
                          width={credential.logo.width}
                          height={credential.logo.height}
                          className="h-6 w-auto max-w-[110px] object-contain"
                          loading="lazy"
                        />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          {footerColumns.map((column) => (
            <div key={column.title} className="lg:col-span-2">
              <h2 className="mb-5 text-xs font-semibold uppercase tracking-[0.18em] text-white">
                {column.title}
              </h2>
              <ul className="space-y-3">
                {column.links.map((link) => (
                  <li key={`${link.label}-${link.href}`}>
                    {link.external ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center gap-1.5 text-sm text-white/55 transition-colors duration-200 hover:text-[#F7CE84]"
                      >
                        <ChevronRight className="h-3 w-3 -ml-0 text-accent/0 transition-all duration-200 group-hover:ml-0 group-hover:text-accent" />
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        prefetch={false}
                        className="group flex items-center gap-1.5 text-sm text-white/55 transition-colors duration-200 hover:text-[#F7CE84]"
                      >
                        <ChevronRight className="h-3 w-3 -ml-0 text-accent/0 transition-all duration-200 group-hover:ml-0 group-hover:text-accent" />
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="lg:col-span-2">
            <h2 className="mb-5 text-xs font-semibold uppercase tracking-[0.18em] text-white">
              Contact Us
            </h2>
            <ul className="space-y-4">
              <li>
                <a
                  href={`tel:${CONTACT_INFO.phone}`}
                  className="flex items-start gap-3 text-sm text-white/55 transition-colors duration-200 hover:text-[#F7CE84]"
                >
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  {CONTACT_INFO.phone}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${CONTACT_INFO.bookingsEmail}`}
                  className="flex items-start gap-3 text-sm text-white/55 transition-colors duration-200 hover:text-[#F7CE84]"
                >
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  {CONTACT_INFO.bookingsEmail}
                </a>
              </li>
              <li>
                <div className="flex items-start gap-3 text-sm text-white/55">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  {CONTACT_INFO.address}
                </div>
              </li>
              <li>
                <div className="flex items-start gap-3 text-sm text-white/55">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  {CONTACT_INFO.hours}
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 border-t border-white/10 pt-10">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2">
            <div>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-white">
                Newsletter
              </h2>
              <p className="mb-4 text-sm text-white/55">
                Subscribe for exclusive travel deals, safari tips, and inspiration.
              </p>
              <form onSubmit={handleNewsletterSubmit} className="flex max-w-md gap-2">
                <div className="flex-1">
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                    className="h-11 border-white/10 bg-white/5 text-white placeholder:text-white/35 focus:border-accent"
                    aria-label="Email address for newsletter"
                  />
                </div>
                <Button
                  type="submit"
                  className="h-11 bg-[#F8D79A] px-4 text-[#0B2A4A] hover:bg-[#FFB627]"
                  aria-label="Subscribe to newsletter"
                >
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </form>
              {subscribed && (
                <p className="dropdown-in mt-2 text-sm text-[#7FB2E0]">
                  Thank you for subscribing!
                </p>
              )}
            </div>

            <div className="flex flex-col items-start justify-end gap-4 text-sm text-white/40 sm:flex-row sm:items-center">
              <Link href="/privacy-policy" className="transition-colors hover:text-[#F7CE84]">
                Privacy Policy
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-sm text-white/40 sm:flex-row">
          <div className="flex flex-col items-center gap-1.5 sm:items-start">
            {HOLIDAY_THEME_ENABLED && (
              <p className="flex items-center gap-1.5 text-[#F7CE84]">
                <Snowflake className="h-3.5 w-3.5" />
                Merry Christmas &amp; a wild New Year from all of us at {COMPANY.shortName}
              </p>
            )}
            <p className="select-none">{COMPANY.copyright}</p>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-4 py-2 font-medium text-white/70 transition-colors hover:border-accent hover:text-white"
            >
              <ShieldCheck className="h-4 w-4" />
              Admin Panel
            </Link>
            <p className="flex items-center gap-1">
              Made with <Heart className="h-3.5 w-3.5 fill-accent text-accent" /> by JengaCode
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}

function SocialIcon({ name }: { name: string }) {
  const icons: Record<string, React.ReactNode> = {
    facebook: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
    instagram: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
      </svg>
    ),
    twitter: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
    youtube: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
        <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
    linkedin: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
    tiktok: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
        <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
      </svg>
    ),
  }

  return icons[name] || null
}