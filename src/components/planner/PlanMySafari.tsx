"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  User, Heart, Users, UsersRound, Briefcase, PawPrint, Binoculars, Camera,
  Mountain, Palmtree, Compass, Wind, TreePine, Bird, Landmark, Coffee,
  ArrowLeft, ArrowRight, Mail, Phone, CheckCircle2, MessageCircle, CalendarDays, PartyPopper,
  RotateCcw, Wallet, Package, X, Save,
  type LucideIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { COMPANY, PLAN_SAFARI_ROUTE, whatsappLink } from "@/lib/constants"
import { getClientSessionId } from "@/lib/session"
import { captureAttribution, getAttribution } from "@/lib/attribution"
import { trackConversion } from "@/lib/conversions"
import { cn } from "@/lib/utils"

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
]

const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

const DRAFT_KEY = "rsg-safari-planner-v1"
const DEFAULT_DAYS = 7
const DEFAULT_TRAVELLERS = 2
const MAX_DAYS = 60
const MAX_TRAVELLERS = 30

interface MonthOption {
  value: string
  label: string
  short: string
}

/** The current month and the next 11 months. Past months are never offered. */
function getUpcomingMonths(): MonthOption[] {
  const now = new Date()
  const options: MonthOption[] = []
  for (let i = 0; i < 12; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1)
    const name = MONTH_NAMES[d.getMonth()]
    const year = d.getFullYear()
    options.push({
      value: `${name} ${year}`,
      label: `${name} ${year}`,
      short: `${MONTHS_SHORT[d.getMonth()]} ${year}`,
    })
  }
  return options
}

const WHO_OPTIONS: { value: string; label: string; icon: LucideIcon }[] = [
  { value: "solo", label: "Solo", icon: User },
  { value: "couple", label: "Couple", icon: Heart },
  { value: "family", label: "Family", icon: Users },
  { value: "friends", label: "Friends", icon: UsersRound },
  { value: "group", label: "Group", icon: Briefcase },
]

const TYPE_OPTIONS: { value: string; label: string; icon: LucideIcon }[] = [
  { value: "first-safari", label: "First Safari", icon: PawPrint },
  { value: "honeymoon", label: "Honeymoon", icon: Heart },
  { value: "family", label: "Family Safari", icon: Users },
  { value: "wildlife", label: "Big Five & Wildlife", icon: Binoculars },
  { value: "photography", label: "Photography", icon: Camera },
  { value: "adventure", label: "Adventure", icon: Mountain },
  { value: "safari-beach", label: "Safari + Beach", icon: Palmtree },
  { value: "custom", label: "Something Custom", icon: Compass },
]

const EXPERIENCE_OPTIONS: { value: string; label: string; icon: LucideIcon }[] = [
  { value: "big-five", label: "Big Five", icon: PawPrint },
  { value: "migration", label: "Wildebeest Migration", icon: Wind },
  { value: "elephants", label: "Elephants", icon: TreePine },
  { value: "birdlife", label: "Birdlife", icon: Bird },
  { value: "photography", label: "Photography", icon: Camera },
  { value: "culture", label: "Culture & People", icon: Landmark },
  { value: "mountains", label: "Mountains & Treks", icon: Mountain },
  { value: "beach", label: "Beach & Islands", icon: Palmtree },
  { value: "relaxation", label: "Relaxation", icon: Coffee },
]

const BUDGET_OPTIONS = [
  { value: "Under $1,000", label: "Under $1,000", sub: "per person" },
  { value: "$1,000 - $2,000", label: "$1,000 – $2,000", sub: "per person" },
  { value: "$2,000 - $4,000", label: "$2,000 – $4,000", sub: "per person" },
  { value: "$4,000+", label: "$4,000+", sub: "per person" },
  { value: "Not sure yet", label: "Not sure yet", sub: "Give me options" },
]

/**
 * Rough planning rates in USD per person per day. These are deliberately broad
 * ranges so the planner can show a helpful ballpark before a consultant sends
 * a real quote based on season, lodges and routing.
 */
const TYPE_RATES: Record<string, { low: number; high: number }> = {
  "first-safari": { low: 300, high: 420 },
  honeymoon: { low: 480, high: 750 },
  family: { low: 270, high: 390 },
  wildlife: { low: 340, high: 480 },
  photography: { low: 360, high: 520 },
  adventure: { low: 320, high: 460 },
  "safari-beach": { low: 420, high: 640 },
  custom: { low: 320, high: 480 },
}

const WHO_FACTOR: Record<string, number> = {
  solo: 1.2,
  couple: 1,
  family: 0.9,
  friends: 0.95,
  group: 0.92,
}

const EXPERIENCE_ADDONS: Record<string, number> = {
  "big-five": 120,
  migration: 250,
  elephants: 80,
  birdlife: 80,
  photography: 180,
  culture: 90,
  mountains: 700,
  beach: 450,
  relaxation: 60,
}

function formatUsd(value: number): string {
  return `$${Math.round(value).toLocaleString("en-US")}`
}

function roundTo(value: number, step: number): number {
  return Math.round(value / step) * step
}

function parsePositiveInt(value: string, fallback: number, max: number): number {
  const match = value.match(/\d+/)
  if (!match) return fallback
  const parsed = Number(match[0])
  if (!Number.isFinite(parsed) || parsed < 1) return fallback
  return Math.min(parsed, max)
}

interface PlannerState {
  whenMonth: string
  flexible: boolean
  who: string
  type: string
  experiences: string[]
  budget: string
  name: string
  email: string
  phone: string
  travellers: string
  days: string
  message: string
  packageSlug: string
  packageName: string
}

const initial: PlannerState = {
  whenMonth: "",
  flexible: false,
  who: "",
  type: "",
  experiences: [],
  budget: "",
  name: "",
  email: "",
  phone: "",
  travellers: "",
  days: "",
  message: "",
  packageSlug: "",
  packageName: "",
}

// Three short steps: trip basics, optional preferences, then contact details.
// (Was six screens; cold ad traffic dropped at every extra step.)
const STEPS = [
  { title: "Tell us about your trip", subtitle: "When, who and what kind of safari – takes about 30 seconds.", icon: Compass, key: "trip" },
  { title: "Budget & must-haves", subtitle: "Both optional – skip anything you're not sure about.", icon: PartyPopper, key: "preferences" },
  { title: "Where should we send your safari plan?", subtitle: "Our team will design a trip and reach out personally within 24 hours.", icon: Mail, key: "contact" },
] as const

export function PlanMySafari() {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState<PlannerState>(initial)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [submitted, setSubmitted] = useState(false)
  const [hydrated, setHydrated] = useState(false)
  const [upcomingMonths] = useState<MonthOption[]>(() => getUpcomingMonths())
  const topRef = useRef<HTMLDivElement>(null)

  // Restore a saved draft and read the optional package context from the URL.
  useEffect(() => {
    const months = getUpcomingMonths()
    const allowedMonths = new Set(months.map((m) => m.value))

    let restoredStep = 0
    let restored: PlannerState = { ...initial }

    try {
      const raw = localStorage.getItem(DRAFT_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as { form?: Partial<PlannerState>; step?: number }
        if (parsed && typeof parsed === "object" && parsed.form) {
          restored = { ...initial, ...parsed.form }
          restored.experiences = Array.isArray(restored.experiences)
            ? restored.experiences.filter((e) => typeof e === "string")
            : []
        }
        if (typeof parsed?.step === "number" && parsed.step >= 0) {
          // Older drafts were saved against six steps: clamp to the last step
          // so returning visitors land on contact details, not out of bounds.
          restoredStep = Math.min(Math.floor(parsed.step), STEPS.length - 1)
        }
      }
    } catch {
      // Ignore unreadable drafts (private browsing, old format, etc.).
    }

    // A saved month that has since passed is cleared rather than submitted.
    if (restored.whenMonth && !allowedMonths.has(restored.whenMonth)) {
      restored.whenMonth = ""
    }

    // A draft saved against the old six-step flow may be missing the basics
    // (when/who/type) now collected on step 1 — send those visitors back there.
    const basicsComplete =
      (restored.flexible || restored.whenMonth !== "") && restored.who !== "" && restored.type !== ""
    if (restoredStep > 0 && !basicsComplete) restoredStep = 0

    // Package context from links such as /plan-my-safari?package=slug&trip=Name
    try {
      const params = new URLSearchParams(window.location.search)
      const packageSlug = params.get("package")?.trim() ?? ""
      const packageName = params.get("trip")?.trim() ?? ""
      if (packageSlug || packageName) {
        restored.packageSlug = packageSlug
        restored.packageName = packageName || packageSlug.replace(/-/g, " ")
      }
    } catch {
      // Ignore malformed URLs.
    }

    // Keep Google Ads / UTM attribution for the session so the lead carries it.
    captureAttribution()

    /* eslint-disable react-hooks/set-state-in-effect */
    setForm(restored)
    setStep(restoredStep)
    setHydrated(true)
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [])

  // Persist answers between visits so nobody loses progress on a refresh.
  useEffect(() => {
    if (!hydrated || submitted) return
    try {
      const hasAnswers = (Object.keys(form) as (keyof PlannerState)[]).some((key) => {
        const value = form[key]
        return Array.isArray(value) ? value.length > 0 : Boolean(value)
      })
      if (!hasAnswers) {
        localStorage.removeItem(DRAFT_KEY)
        return
      }
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ form, step, savedAt: Date.now() }))
    } catch {
      // Storage can be unavailable; the planner still works in-memory.
    }
  }, [form, step, hydrated, submitted])

  const set = <K extends keyof PlannerState>(key: K, value: PlannerState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  const toggleExperience = (value: string) =>
    setForm((prev) => ({
      ...prev,
      experiences: prev.experiences.includes(value)
        ? prev.experiences.filter((e) => e !== value)
        : [...prev.experiences, value],
    }))

  const daysNumber = parsePositiveInt(form.days, DEFAULT_DAYS, MAX_DAYS)
  const travellersNumber = parsePositiveInt(form.travellers, DEFAULT_TRAVELLERS, MAX_TRAVELLERS)
  const daysIsDefault = !/\d+/.test(form.days)
  const travellersIsDefault = !/\d+/.test(form.travellers)
  const emailValid = !form.email.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
  const daysValid = !form.days.trim() || (Number(form.days) >= 1 && Number(form.days) <= MAX_DAYS)

  const canContinue = useMemo(() => {
    switch (step) {
      case 0:
        return (form.flexible || form.whenMonth !== "") && form.who !== "" && form.type !== ""
      case 1:
        // Budget and experiences are optional — never block a lead on them.
        return true
      case 2:
        return (
          (form.name.trim() !== "" || form.email.trim() !== "" || form.phone.trim() !== "") &&
          emailValid &&
          daysValid
        )
      default: return false
    }
  }, [step, form, emailValid, daysValid])

  const estimate = useMemo(() => {
    if (!form.type) return null
    const rates = TYPE_RATES[form.type] ?? TYPE_RATES.custom
    const factor = WHO_FACTOR[form.who] ?? 1
    const addOns = form.experiences.reduce((total, exp) => total + (EXPERIENCE_ADDONS[exp] ?? 0), 0)
    const baseLow = rates.low * daysNumber * factor + addOns * 0.85
    const baseHigh = rates.high * daysNumber * factor + addOns * 1.15
    const perPersonLow = roundTo(baseLow, 50)
    const perPersonHigh = roundTo(baseHigh, 50)
    const totalLow = roundTo(perPersonLow * travellersNumber, 50)
    const totalHigh = roundTo(perPersonHigh * travellersNumber, 50)
    return {
      perPersonLow,
      perPersonHigh,
      totalLow,
      totalHigh,
      days: daysNumber,
      travellers: travellersNumber,
    }
  }, [form.type, form.who, form.experiences, daysNumber, travellersNumber])

  const budgetLabel = form.budget
    ? (BUDGET_OPTIONS.find((o) => o.value === form.budget)?.label ?? form.budget)
    : ""

  const summaryMessage = useMemo(() => {
    const lines: string[] = []
    lines.push(`Hi ${COMPANY.shortName}! I'd like to plan a safari.`)
    if (form.packageName) {
      lines.push(
        form.packageSlug
          ? `Package of interest: ${form.packageName} (/holiday-packages/${form.packageSlug})`
          : `Package of interest: ${form.packageName}`
      )
    }
    lines.push(form.flexible || !form.whenMonth ? "When: dates flexible" : `When: ${form.whenMonth}`)
    if (form.who) lines.push(`Travelling as: ${WHO_OPTIONS.find((o) => o.value === form.who)?.label ?? form.who}`)
    if (form.type) lines.push(`Trip type: ${TYPE_OPTIONS.find((o) => o.value === form.type)?.label ?? form.type}`)
    if (form.experiences.length > 0) {
      lines.push(`Interests: ${form.experiences.map((e) => EXPERIENCE_OPTIONS.find((o) => o.value === e)?.label ?? e).join(", ")}`)
    }
    if (form.travellers) lines.push(`Travellers: ${form.travellers}`)
    if (form.days) lines.push(`Duration: ${form.days} days`)
    if (estimate) {
      lines.push(
        `Estimated range: ${formatUsd(estimate.perPersonLow)} – ${formatUsd(estimate.perPersonHigh)} per person (${formatUsd(estimate.totalLow)} – ${formatUsd(estimate.totalHigh)} total)`
      )
    }
    if (form.budget) {
      lines.push(
        form.budget === "Not sure yet"
          ? "Budget preference: Not sure yet – open to options"
          : `Budget preference: ${budgetLabel} per person`
      )
    }
    if (form.message) lines.push(`Note: ${form.message}`)
    return lines.join("\n")
  }, [form, estimate, budgetLabel])

  const whatsappUrl = useMemo(() => whatsappLink(summaryMessage), [summaryMessage])

  const resetPlanner = () => {
    if (
      !submitted &&
      step > 0 &&
      typeof window !== "undefined" &&
      !window.confirm("Clear your saved answers and start over?")
    ) {
      return
    }
    try {
      localStorage.removeItem(DRAFT_KEY)
    } catch {
      // Ignore storage errors.
    }
    setForm(initial)
    setStep(0)
    setSubmitted(false)
    setError("")
  }

  const goToStep = (next: number) => {
    setStep(next)
    setError("")
  }

  const submit = async () => {
    if (!canContinue) return
    setError("")
    setSubmitting(true)
    try {
      let crmOk = false
      try {
        const attribution = getAttribution()
        const payload = {
          source: "planner",
          utm_source: attribution.utm_source,
          utm_medium: attribution.utm_medium,
          utm_campaign: attribution.utm_campaign,
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          country: "Kenya / Tanzania",
          destination: form.packageName || (form.type ? "Custom safari package" : ""),
          travel_date: form.flexible ? "flexible" : form.whenMonth,
          days: form.days,
          budget: form.budget,
          adults: form.travellers,
          message: [
            form.packageName ? `Package of interest: ${form.packageName}. ` : "",
            form.type ? `Trip type: ${form.type}. ` : "",
            form.experiences.length ? `Interests: ${form.experiences.join(", ")}. ` : "",
            form.who ? `Travel style: ${form.who}. ` : "",
            estimate
              ? `Estimated range: ${formatUsd(estimate.perPersonLow)} - ${formatUsd(estimate.perPersonHigh)} per person. `
              : "",
            form.message,
          ].join(""),
          page: PLAN_SAFARI_ROUTE,
          session_id: getClientSessionId(),
        }
        const res = await fetch("/api/leads", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
        crmOk = res.ok
        if (!res.ok) {
          const data = await res.json().catch(() => ({}))
          console.warn("Lead API failed:", data?.error || res.status)
        }
      } catch (e) {
        crmOk = false
        console.warn("Lead API failed:", e)
      }

      let emailOk = false
      try {
        const emailjs = await import("@emailjs/browser")
        await emailjs.default.send(
          process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID!,
          process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID!,
          {
            to_email: COMPANY.email,
            fullName: form.name.trim() || "Not provided",
            email: form.email.trim() || "Not provided",
            phone: form.phone.trim() || "Not provided",
            country: "Kenya / Tanzania",
            destination: form.packageName || (form.type ? (TYPE_OPTIONS.find((o) => o.value === form.type)?.label ?? form.type) : "Custom safari"),
            package: form.packageName || "Plan My Safari",
            travelDate: form.flexible ? "Flexible dates" : form.whenMonth,
            days: form.days || "Not specified",
            adults: form.travellers || "Not specified",
            children: "",
            budget: form.budget || "Not specified",
            specialRequests: [
              form.packageName ? `Package of interest: ${form.packageName}. ` : "",
              form.type ? `Trip type: ${form.type}. ` : "",
              form.experiences.length ? `Interests: ${form.experiences.join(", ")}. ` : "",
              form.who ? `Travel style: ${form.who}. ` : "",
              estimate
                ? `Estimated range: ${formatUsd(estimate.perPersonLow)} - ${formatUsd(estimate.perPersonHigh)} per person. `
                : "",
              form.message,
            ].join("").trim() || "None",
            source: "Plan My Safari",
            message: summaryMessage,
          },
          process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY!
        )
        emailOk = true
      } catch (e) {
        console.warn("EmailJS failed:", e)
      }

      if (!crmOk && !emailOk) {
        throw new Error("We couldn't send your safari plan. Please try again or contact us directly on WhatsApp.")
      }
      try {
        localStorage.removeItem(DRAFT_KEY)
      } catch {
        // Ignore storage errors.
      }
      trackConversion({ type: "planner", label: "plan_my_safari", details: form.packageSlug || form.type || "custom" })
      setSubmitted(true)
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  const progress = Math.round(((step + (submitted ? 1 : 0)) / STEPS.length) * 100)
  const hasProgress = step > 0 || Object.values(form).some((value) => (Array.isArray(value) ? value.length > 0 : Boolean(value)))

  return (
    <div className="min-h-screen flex flex-col" ref={topRef}>
      <section className="relative flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 py-12 sm:py-16">
        {!submitted ? (
          <>
            {/* Progress header */}
            <div className="mb-8">
              <div className="flex items-center justify-between gap-3 mb-3">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                  Plan My Safari
                </p>
                <div className="flex items-center gap-3">
                  {hydrated && hasProgress && (
                    <span className="hidden items-center gap-1 text-[11px] text-muted-foreground sm:inline-flex">
                      <Save className="h-3 w-3" aria-hidden="true" /> Saved on this device
                    </span>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Step {step + 1} of {STEPS.length}
                  </p>
                </div>
              </div>
              <div
                className="h-1.5 rounded-full bg-muted overflow-hidden"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
                aria-label="Planner progress"
              >
                <div
                  className="h-full rounded-full gradient-primary transition-[width] duration-500 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex items-center justify-between mt-3">
                {STEPS.map((s, i) => (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => i < step && goToStep(i)}
                    disabled={i >= step}
                    className={cn(
                      "flex items-center justify-center w-7 h-7 rounded-full text-xs font-semibold border transition-all",
                      i < step
                        ? "bg-primary text-primary-foreground border-primary cursor-pointer"
                        : i === step
                          ? "border-primary text-primary"
                          : "border-border text-muted-foreground cursor-default"
                    )}
                    aria-label={`Step ${i + 1}: ${s.title}`}
                    aria-current={i === step ? "step" : undefined}
                  >
                    {i < step ? <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> : i + 1}
                  </button>
                ))}
              </div>
              {hasProgress && (
                <div className="mt-4 flex items-center justify-between gap-3">
                  <p className="text-xs text-muted-foreground">
                    Your answers are saved on this device, so you can come back later.
                  </p>
                  <button
                    type="button"
                    onClick={resetPlanner}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" /> Start over
                  </button>
                </div>
              )}
            </div>

            {form.packageName && (
              <div className="mb-8 flex items-start gap-3 rounded-2xl border border-primary/20 bg-primary/[0.06] p-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <Package className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
                    Planning around this trip
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-foreground">{form.packageName}</p>
                  {form.packageSlug && (
                    <Link
                      href={`/holiday-packages/${form.packageSlug}`}
                      className="mt-1 inline-block text-xs text-primary underline-offset-2 hover:underline"
                    >
                      View package details
                    </Link>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, packageSlug: "", packageName: "" }))}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
                  aria-label="Remove package from planner"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}

            <div key={step} className="planner-step">
              <div className="mb-8">
                <h1 className="font-display text-3xl sm:text-4xl font-medium text-foreground mb-2 leading-tight">
                  {STEPS[step].title}
                </h1>
                <p className="text-muted-foreground">{STEPS[step].subtitle}</p>
                {step === 0 && !canContinue && (
                  <p className="mt-3 rounded-xl bg-muted/70 px-4 py-2.5 text-xs text-muted-foreground">
                    Pick a month (or &ldquo;flexible&rdquo;), who&apos;s travelling and a kind of trip to continue.
                  </p>
                )}
              </div>

              {step === 0 && (
                <div className="space-y-7">
                  <div>
                    <p className="text-sm font-medium text-foreground mb-2.5" id="planner-month-label">
                      When are you thinking of travelling?
                    </p>
                    <div
                      className="grid grid-cols-3 sm:grid-cols-4 gap-2"
                      role="group"
                      aria-labelledby="planner-month-label"
                    >
                      {upcomingMonths.map((m) => (
                        <button
                          key={m.value}
                          type="button"
                          aria-pressed={form.whenMonth === m.value}
                          onClick={() => { set("whenMonth", m.value); set("flexible", false) }}
                          className={cn(
                            "h-10 rounded-xl text-sm font-medium border transition-all",
                            form.whenMonth === m.value
                              ? "border-primary bg-primary/10 text-primary"
                              : "border-border bg-card text-foreground hover:border-primary/40"
                          )}
                        >
                          {m.short}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      aria-pressed={form.flexible}
                      onClick={() => set("flexible", !form.flexible)}
                      className={cn(
                        "mt-3 flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all",
                        form.flexible
                          ? "border-primary bg-primary/10"
                          : "border-border bg-card hover:border-primary/40"
                      )}
                    >
                      <span className={cn(
                        "flex items-center justify-center w-5 h-5 shrink-0 rounded-md border",
                        form.flexible ? "bg-primary border-primary" : "border-muted-foreground/50"
                      )}>
                        {form.flexible && <CheckCircle2 className="w-4 h-4 text-primary-foreground" aria-hidden="true" />}
                      </span>
                      <span>
                        <span className="block text-sm font-medium text-foreground">Dates not decided – I&apos;m flexible</span>
                        <span className="block text-xs text-muted-foreground">We&apos;ll suggest the best window for what you want to see.</span>
                      </span>
                    </button>
                  </div>

                  <div>
                    <p className="mb-2.5 text-sm font-medium text-foreground" id="planner-who-label">
                      Who&apos;s going? <span className="font-normal text-muted-foreground">(pick one)</span>
                    </p>
                    <div className="flex flex-wrap gap-2" role="group" aria-labelledby="planner-who-label">
                      {WHO_OPTIONS.map((opt) => {
                        const active = form.who === opt.value
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            aria-pressed={active}
                            onClick={() => set("who", opt.value)}
                            className={cn(
                              "inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-all",
                              active
                                ? "border-primary bg-primary/10 text-primary"
                                : "border-border bg-card text-foreground hover:border-primary/40"
                            )}
                          >
                            <opt.icon className={cn("h-4 w-4", active ? "text-primary" : "text-muted-foreground")} aria-hidden="true" />
                            {opt.label}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="mb-2.5 text-sm font-medium text-foreground" id="planner-type-label">
                      What kind of trip? <span className="font-normal text-muted-foreground">(pick one)</span>
                    </p>
                    <div className="flex flex-wrap gap-2" role="group" aria-labelledby="planner-type-label">
                      {TYPE_OPTIONS.map((opt) => {
                        const active = form.type === opt.value
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            aria-pressed={active}
                            onClick={() => set("type", opt.value)}
                            className={cn(
                              "inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-all",
                              active
                                ? "border-primary bg-primary/10 text-primary"
                                : "border-border bg-card text-foreground hover:border-primary/40"
                            )}
                          >
                            <opt.icon className={cn("h-4 w-4 shrink-0", active ? "text-primary" : "text-muted-foreground")} aria-hidden="true" />
                            {opt.label}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div className="max-w-xs">
                    <label htmlFor="p-days" className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-foreground">
                      <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" /> How many days? <span className="font-normal text-muted-foreground">(optional)</span>
                    </label>
                    <Input
                      id="p-days"
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={MAX_DAYS}
                      value={form.days}
                      onChange={(e) => set("days", e.target.value)}
                      placeholder="e.g. 7"
                      className="h-12"
                      aria-describedby="p-days-hint"
                    />
                    <p id="p-days-hint" className={cn("mt-1.5 text-xs", daysValid ? "text-muted-foreground" : "text-destructive")}>
                      {daysValid
                        ? "Not sure yet? Leave it blank and we'll suggest a length."
                        : `Please enter between 1 and ${MAX_DAYS} days.`}
                    </p>
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-7">
                  <div>
                    <p className="mb-2.5 text-sm font-medium text-foreground" id="planner-experiences-label">
                      What do you most want to experience? <span className="font-normal text-muted-foreground">(pick any)</span>
                    </p>
                    <div className="flex flex-wrap gap-2" role="group" aria-labelledby="planner-experiences-label">
                      {EXPERIENCE_OPTIONS.map((opt) => {
                        const active = form.experiences.includes(opt.value)
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            aria-pressed={active}
                            onClick={() => toggleExperience(opt.value)}
                            className={cn(
                              "inline-flex h-10 items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition-all",
                              active
                                ? "border-primary bg-primary/10 text-primary"
                                : "border-border bg-card text-foreground hover:border-primary/40"
                            )}
                          >
                            <opt.icon className={cn("h-4 w-4 shrink-0", active ? "text-primary" : "text-muted-foreground")} aria-hidden="true" />
                            {opt.label}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="mb-2.5 text-sm font-medium text-foreground" id="planner-budget-label">
                      Rough budget per person <span className="font-normal text-muted-foreground">(optional)</span>
                    </p>
                    <div className="space-y-2.5" role="group" aria-labelledby="planner-budget-label">
                      {BUDGET_OPTIONS.map((opt) => {
                        const active = form.budget === opt.value
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            aria-pressed={active}
                            onClick={() => set("budget", active ? "" : opt.value)}
                            className={cn(
                              "flex w-full items-center justify-between gap-4 rounded-xl border px-4 py-3 text-left transition-all",
                              active
                                ? "border-primary bg-primary/10"
                                : "border-border bg-card hover:border-primary/40"
                            )}
                          >
                            <span className={cn("text-sm font-medium", active ? "text-primary" : "text-foreground")}>{opt.label}</span>
                            <span className="text-xs text-muted-foreground">{opt.sub}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div className="max-w-xs">
                    <label htmlFor="p-travellers" className="mb-1.5 block text-sm font-medium text-foreground">
                      How many travellers? <span className="font-normal text-muted-foreground">(optional)</span>
                    </label>
                    <Input
                      id="p-travellers"
                      value={form.travellers}
                      onChange={(e) => set("travellers", e.target.value)}
                      placeholder="e.g. 2 adults + 1 child"
                      className="h-12"
                    />
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="p-name" className="block text-sm font-medium text-foreground mb-1.5">Full name *</label>
                      <Input
                        id="p-name"
                        value={form.name}
                        onChange={(e) => set("name", e.target.value)}
                        placeholder="Jane Doe"
                        className="h-12"
                        autoComplete="name"
                      />
                    </div>
                    <div>
                      <label htmlFor="p-phone" className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-foreground">
                        <Phone className="w-3.5 h-3.5" aria-hidden="true" /> WhatsApp / phone
                      </label>
                      <Input
                        id="p-phone"
                        value={form.phone}
                        onChange={(e) => set("phone", e.target.value)}
                        placeholder="+1 555 000 0000"
                        className="h-12"
                        autoComplete="tel"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="p-email" className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-foreground">
                      <Mail className="w-3.5 h-3.5" aria-hidden="true" /> Email
                    </label>
                    <Input
                      id="p-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => set("email", e.target.value)}
                      placeholder="you@email.com"
                      className="h-12"
                      autoComplete="email"
                      aria-invalid={!emailValid}
                      aria-describedby={!emailValid ? "p-email-error" : undefined}
                    />
                    {!emailValid && (
                      <p id="p-email-error" className="mt-1.5 text-xs text-destructive">
                        Please enter a valid email address, or leave it blank and share a phone number instead.
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="p-message" className="block text-sm font-medium text-foreground mb-1.5">
                      Anything else we should know?
                    </label>
                    <Textarea
                      id="p-message"
                      value={form.message}
                      onChange={(e) => set("message", e.target.value)}
                      placeholder="Special occasions, mobility needs, must-see parks, travel dates…"
                      rows={4}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Add a name, email or phone so we can send your plan. No spam – just your safari.
                  </p>
                </div>
              )}
            </div>

            {estimate && step >= 1 && (
              <div className="mt-8 rounded-2xl border border-accent/35 bg-gradient-to-br from-accent/[0.14] via-card to-card p-5">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/20 text-primary">
                    <Wallet className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">Your estimated budget range</p>
                    <p className="mt-1 font-display text-2xl text-primary">
                      {formatUsd(estimate.perPersonLow)} – {formatUsd(estimate.perPersonHigh)}
                      <span className="ml-1 font-sans text-xs font-normal text-muted-foreground">per person</span>
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Around {formatUsd(estimate.totalLow)} – {formatUsd(estimate.totalHigh)} total for {estimate.travellers}{" "}
                      {estimate.travellers === 1 ? "traveller" : "travellers"} over {estimate.days} days
                      {daysIsDefault ? " (assuming 7 days)" : ""}
                      {travellersIsDefault ? " (assuming 2 travellers)" : ""}.
                    </p>
                    <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                      This is a planning estimate only, not a quote. Your final price depends on season, lodges, park fees and the exact route we design together.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {error && (
              <p role="alert" className="mt-6 rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {error}
              </p>
            )}

            <div className="mt-10 flex items-center justify-between gap-4">
              <Button
                variant="ghost"
                onClick={() => goToStep(Math.max(0, step - 1))}
                disabled={step === 0}
                className={cn("gap-2", step === 0 && "invisible")}
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Back
              </Button>
              {step < STEPS.length - 1 ? (
                <Button
                  onClick={() => canContinue && goToStep(step + 1)}
                  disabled={!canContinue}
                  className="h-12 px-8 gap-2 gradient-primary text-white border-0 shadow-premium"
                >
                  Continue <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Button>
              ) : (
                <Button
                  onClick={submit}
                  disabled={!canContinue || submitting}
                  className="h-12 px-8 gap-2 gradient-primary text-white border-0 shadow-premium text-base font-semibold"
                >
                  {submitting ? "Sending…" : "Build My Safari"}
                  {!submitting && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
                </Button>
              )}
            </div>

            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => window.open(whatsappUrl, "_blank", "noopener,noreferrer")}
                className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary/[0.06]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Send my selections on WhatsApp instead
              </button>
            </div>
          </>
        ) : (
          <div className="planner-step text-center py-10">
            <div className="mx-auto w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-6">
              <CheckCircle2 className="w-10 h-10 text-primary" aria-hidden="true" />
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-medium text-foreground mb-3 leading-tight">
              Your safari plan is on the way!
            </h1>
            <p className="text-muted-foreground max-w-md mx-auto mb-4">
              Thanks {form.name || "there"} – our team is already working on your trip. Expect a personal reply within 24 hours with a first draft.
            </p>
            <p className="text-sm text-muted-foreground max-w-md mx-auto mb-8">
              Prefer to chat right now? Message us on WhatsApp and we&apos;ll start planning together.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button
                onClick={() => window.open(whatsappUrl, "_blank", "noopener,noreferrer")}
                className="h-13 px-8 gap-2 bg-[#25D366] hover:bg-[#1fb857] text-white border-0 text-base font-semibold"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" /> Continue on WhatsApp
              </Button>
              <Button
                variant="outline"
                onClick={resetPlanner}
                className="h-13 px-8 border-border text-foreground"
              >
                Plan another trip
              </Button>
            </div>
          </div>
        )}
      </section>

      <div className="hidden sm:block relative h-40 overflow-hidden">
        <Image
          src="/images/local/pin_6b44e79b5d7aa2ee44a00365a86144c0.jpg"
          alt=""
          fill
          loading="lazy"
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#06101C]/50 to-transparent" />
      </div>
    </div>
  )
}
