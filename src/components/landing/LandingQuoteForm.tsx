"use client"

import { useEffect, useMemo, useState } from "react"
import { ArrowRight, CheckCircle2, Loader2, MessageCircle, ShieldCheck } from "lucide-react"
import { captureAttribution, getAttribution } from "@/lib/attribution"
import { COMPANY } from "@/lib/constants"
import { trackConversion } from "@/lib/conversions"
import { getClientSessionId } from "@/lib/session"
import { cn } from "@/lib/utils"

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
]

function upcomingMonths(): { value: string; label: string }[] {
  const now = new Date()
  const options: { value: string; label: string }[] = []
  for (let i = 0; i < 12; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1)
    options.push({
      value: `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`,
      label: `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`,
    })
  }
  return options
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

interface LandingQuoteFormProps {
  slug: string
  pageHeading: string
  destinationLabel: string
  title: string
  subtitle: string
  whatsappUrl: string
}

/**
 * Short three-field quote form used above the fold on the paid-search landing
 * pages (/safari-offers/<slug>). Only asks for a name, one contact channel and
 * a travel month — enough for a consultant to reply with a real quote.
 */
export function LandingQuoteForm({
  slug,
  pageHeading,
  destinationLabel,
  title,
  subtitle,
  whatsappUrl,
}: LandingQuoteFormProps) {
  const [name, setName] = useState("")
  const [contact, setContact] = useState("")
  const [month, setMonth] = useState("")
  const [note, setNote] = useState("")
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle")
  const [error, setError] = useState("")
  const [attempted, setAttempted] = useState(false)
  const months = useMemo(() => upcomingMonths(), [])

  useEffect(() => {
    // Pick up gclid / utm_* from the ad click and keep it for this session.
    captureAttribution()
  }, [])

  const contactIsEmail = contact.includes("@")
  const contactValid = contactIsEmail
    ? EMAIL_RE.test(contact.trim())
    : contact.replace(/\D/g, "").length >= 7

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (status === "sending") return
    setAttempted(true)
    if (!name.trim()) {
      setError("Please tell us your name.")
      return
    }
    if (!contact.trim()) {
      setError("Add your email or WhatsApp number so we can send your quote.")
      return
    }
    if (!contactValid) {
      setError(
        contactIsEmail
          ? "That email address doesn't look right — please check it."
          : "That phone number looks too short — please include your country code."
      )
      return
    }

    setError("")
    setStatus("sending")
    const attribution = getAttribution()
    const email = contactIsEmail ? contact.trim().toLowerCase() : ""
    const phone = contactIsEmail ? "" : contact.trim()
    const summary = [
      `Quote request from the ${pageHeading} landing page.`,
      month ? `Travel month: ${month}.` : "Travel month: flexible / not sure yet.",
      note.trim() ? `Note: ${note.trim()}` : "",
    ]
      .filter(Boolean)
      .join(" ")

    try {
      let crmOk = false
      try {
        const res = await fetch("/api/leads", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            source: "ad_landing",
            utm_source: attribution.utm_source,
            utm_medium: attribution.utm_medium,
            utm_campaign: attribution.utm_campaign,
            name: name.trim(),
            email,
            phone,
            destination: destinationLabel,
            travel_date: month || "flexible",
            message: summary,
            page: `/safari-offers/${slug}`,
            session_id: getClientSessionId(),
          }),
        })
        crmOk = res.ok
      } catch {
        crmOk = false
      }

      // If the CRM write failed, fall back to the EmailJS notification so the
      // enquiry is not lost.
      let emailOk = false
      if (!crmOk) {
        try {
          const emailjs = await import("@emailjs/browser")
          await emailjs.default.send(
            process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID!,
            process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID!,
            {
              to_email: COMPANY.email,
              fullName: name.trim(),
              email: email || "Not provided",
              phone: phone || "Not provided",
              country: "",
              destination: destinationLabel,
              package: destinationLabel,
              travelDate: month || "Flexible dates",
              days: "Not specified",
              adults: "Not specified",
              children: "",
              budget: "Not specified",
              specialRequests: summary,
              source: "Ad landing page",
              message: summary,
            },
            process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY!
          )
          emailOk = true
        } catch {
          emailOk = false
        }
      }

      if (!crmOk && !emailOk) {
        throw new Error("We couldn't send your request. Please try again or message us on WhatsApp.")
      }

      trackConversion({
        type: "package_inquiry",
        label: `ad_landing_${slug}`,
        details: destinationLabel,
      })
      setStatus("done")
    } catch (err) {
      setStatus("idle")
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.")
    }
  }

  const fieldClass =
    "h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/25 aria-[invalid=true]:border-destructive"

  if (status === "done") {
    return (
      <div className="rounded-2xl bg-card p-5 text-foreground shadow-2xl ring-1 ring-black/5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
            <CheckCircle2 className="h-5 w-5 text-primary" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-xl font-medium leading-tight">
              Thanks{name.trim() ? `, ${name.trim().split(/\s+/)[0]}` : ""} — your quote request is in.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              A safari consultant will reply within 24 hours with a personal itinerary and a
              realistic price. No obligation.
            </p>
          </div>
        </div>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#25D366] text-sm font-semibold text-white transition hover:bg-[#1fb857]"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          Chat now on WhatsApp
        </a>
      </div>
    )
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={title}
      className="rounded-2xl bg-card p-4 text-foreground shadow-2xl ring-1 ring-black/5 sm:p-5"
    >
      <div className="mb-3">
        <h2 className="font-display text-lg font-medium leading-tight sm:text-xl">{title}</h2>
        <p className="mt-1 hidden text-xs leading-snug text-muted-foreground sm:block">{subtitle}</p>
      </div>

      <div className="space-y-2.5">
        <div>
          <label htmlFor={`lq-name-${slug}`} className="mb-1 block text-xs font-medium text-muted-foreground">
            Full name
          </label>
          <input
            id={`lq-name-${slug}`}
            name="name"
            type="text"
            autoComplete="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Jane Doe"
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor={`lq-contact-${slug}`} className="mb-1 block text-xs font-medium text-muted-foreground">
            Email or WhatsApp number
          </label>
          <input
            id={`lq-contact-${slug}`}
            name="contact"
            type="text"
            autoComplete="email"
            required
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="you@email.com or +1 555 000 0000"
            aria-invalid={attempted && contact.length > 0 && !contactValid}
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor={`lq-month-${slug}`} className="mb-1 block text-xs font-medium text-muted-foreground">
            When do you want to travel?
          </label>
          <select
            id={`lq-month-${slug}`}
            name="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className={cn(fieldClass, "appearance-none bg-[length:16px] pr-8")}
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
              backgroundRepeat: "no-repeat",
              backgroundPosition: "right 0.65rem center",
            }}
          >
            <option value="">Flexible / not sure yet</option>
            {months.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        <details className="group text-xs">
          <summary className="cursor-pointer list-none font-medium text-primary underline-offset-2 hover:underline [&::-webkit-details-marker]:hidden">
            Add a note (optional)
          </summary>
          <textarea
            name="note"
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Number of travellers, budget, must-see parks…"
            className="mt-2 w-full resize-none rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/25"
          />
        </details>
      </div>

      {error && (
        <p role="alert" className="mt-2.5 text-xs font-medium text-destructive">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="mt-3.5 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-semibold text-primary-foreground shadow-md transition hover:bg-primary/90 active:scale-[0.99] disabled:opacity-70"
      >
        {status === "sending" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Sending…
          </>
        ) : (
          <>
            Get My Free Quote <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </>
        )}
      </button>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <ShieldCheck className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          Free quote · No obligation · Reply in 24h
        </span>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-medium text-[#128C4A] hover:underline dark:text-[#25D366]"
        >
          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
          WhatsApp us instead
        </a>
      </div>
      <p className="mt-1.5 text-[10px] leading-snug text-muted-foreground">
        We only use your details to prepare your quote. Read our{" "}
        <a href="/privacy-policy" className="underline underline-offset-2 hover:text-foreground">
          Privacy Policy
        </a>
        .
      </p>
    </form>
  )
}
