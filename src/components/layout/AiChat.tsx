"use client"

import { useState, useRef, useEffect, useCallback, useMemo } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import {
  X,
  Send,
  HeadphonesIcon,
  Phone,
  CalendarDays,
  Users,
  Mail,
  MessageCircle,
  Sparkles,
  Loader2,
  ArrowRight,
  ShieldCheck,
  Check,
} from "lucide-react"
import { trackConversion } from "@/lib/conversions"
import { COMPANY, whatsappLink } from "@/lib/constants"

interface ChatMessage {
  id: number
  role: "user" | "assistant" | "owner"
  content: string
  created_at?: string
}

const QUICK_REPLIES = [
  "Plan a safari",
  "Honeymoon ideas",
  "Best time to visit",
  "Family safari",
  "Get a quote",
]

// The chat teaser waits a varied amount of time before appearing and then
// stays quiet for a while so it does not feel like a repetitive pop-up.
const TEASER_STORAGE_KEY = "rsgt_chat_teaser_last_seen"
const TEASER_COOLDOWN_MS = 12 * 60 * 60 * 1000
const TEASER_MIN_DELAY_MS = 12_000
const TEASER_MAX_DELAY_MS = 40_000

function ensureSessionId(): string {
  try {
    const existing = localStorage.getItem("rsgt_session_id")
    if (existing) return existing
    const id = "chat-" + crypto.randomUUID()
    localStorage.setItem("rsgt_session_id", id)
    return id
  } catch {
    return "chat-" + Math.random().toString(36).slice(2)
  }
}

function greetingFor(path: string): string {
  if (path.startsWith("/honeymoon-packages"))
    return 'Planning a honeymoon? I can help you shape a private safari-and-beach escape — Mara sunsets, Zanzibar sand. Tell me your travel month and how many nights you have, or tap "Get a tailored quote".'
  if (path.startsWith("/deals"))
    return 'Looking for a better deal? I can match you to a current offer and check what fits your dates. Tell me when you would like to travel, or tap "Get a tailored quote".'
  if (path.startsWith("/kenya-tours"))
    return 'Kenya is our home ground. Ask me about the Masai Mara, Amboseli, Diani or a private family safari — or tap "Get a tailored quote" and a Nairobi specialist will reply within 24 hours.'
  if (path.startsWith("/tanzania-tours"))
    return 'Planning Tanzania? I can help with the Serengeti, Ngorongoro, Zanzibar and Kilimanjaro. Tell me your travel month and party size, or tap "Get a tailored quote".'
  if (path.startsWith("/beach-holidays"))
    return 'Dreaming of the coast? I can pair Diani or Zanzibar with a safari. Tell me your dates and how long you have, or tap "Get a tailored quote".'
  if (path.startsWith("/mountain-trekking"))
    return "Climbing Kilimanjaro or Mount Kenya? Tell me your preferred route and travel month and I'll point you to the right trek — or tap \"Get a tailored quote\"."
  if (path.startsWith("/holiday-packages"))
    return 'I can compare these safaris for your dates, party size and budget level. Ask me anything, or tap "Get a tailored quote" for a personal itinerary.'
  if (path.startsWith("/plan-my-safari"))
    return 'You are in the right place. Share your travel month, party size and must-sees and I will help shape the trip — or tap "Get a tailored quote" and a specialist will take it from here.'
  return "Jambo! I'm the Ready Set Go safari assistant. I can help with Kenya and Tanzania safaris, honeymoons, beach add-ons and mountain treks. What would you like to plan?"
}

// Matches full URLs and internal safari/travel links so replies are tappable.
const LINK_RE =
  /(https?:\/\/[^\s)]+|\/(?:holiday-packages|honeymoon-packages|deals|kenya-tours|tanzania-tours|beach-holidays|mountain-trekking|plan-my-safari|contact|travel-guide)(?:\/[a-z0-9-]+)?)/gi

function cleanHref(raw: string): string {
  return raw.replace(/[.,;:!?)]+$/, "")
}

function isValidContact(value: string): boolean {
  const trimmed = value.trim()
  if (!trimmed) return false
  if (trimmed.includes("@")) return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)
  const digits = trimmed.replace(/\D/g, "")
  return digits.length >= 9 && digits.length <= 15
}

function MessageText({ content }: { content: string }) {
  const parts = content.split(LINK_RE)
  return (
    <>
      {parts.map((part, index) => {
        if (!part) return null
        const href = cleanHref(part)
        const trailing = part.slice(href.length)
        if (/^https?:\/\//i.test(href)) {
          return (
            <span key={index}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 break-all hover:opacity-80"
              >
                {href}
              </a>
              {trailing}
            </span>
          )
        }
        if (href.startsWith("/")) {
          return (
            <span key={index}>
              <Link href={href} className="underline underline-offset-2 font-medium hover:opacity-80">
                {href}
              </Link>
              {trailing}
            </span>
          )
        }
        return <span key={index}>{part}</span>
      })}
    </>
  )
}

export function AiChat() {
  const pathname = usePathname() || "/"
  const greeting = useMemo(() => greetingFor(pathname), [pathname])
  const waHref = useMemo(
    () =>
      whatsappLink(
        `Hello Ready Set Go Safaris, I'm on ${pathname} and would like help planning my trip.`
      ),
    [pathname]
  )

  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [takenOver, setTakenOver] = useState(false)
  const [hydrated, setHydrated] = useState(false)
  const [teaser, setTeaser] = useState(false)
  const [showQuoteForm, setShowQuoteForm] = useState(false)
  const [quoteSubmitting, setQuoteSubmitting] = useState(false)
  const [quoteDone, setQuoteDone] = useState(false)
  const [quoteError, setQuoteError] = useState("")
  const [quote, setQuote] = useState({ name: "", contact: "", dates: "", travellers: "" })

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const chatScrollRef = useRef<HTMLDivElement>(null)
  const stickToBottomRef = useRef(true)
  const inputRef = useRef<HTMLInputElement>(null)
  const lastIdRef = useRef(0)
  const sessionIdRef = useRef<string>("")
  const conversionTrackedRef = useRef(false)
  // Negative ids for optimistic bubbles, kept stable and collision-free.
  const localIdRef = useRef(-1)

  const messagesForApi = useCallback((): { role: string; content: string }[] => {
    return messages.map((m) => ({ role: m.role, content: m.content }))
  }, [messages])

  const nextLocalId = () => {
    const id = localIdRef.current
    localIdRef.current -= 1
    return id
  }

  const syncMessages = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/chat/messages?session_id=${encodeURIComponent(sessionIdRef.current)}&after_id=${lastIdRef.current}`,
        { cache: "no-store" }
      )
      if (!res.ok) return
      const data = await res.json()
      if (Array.isArray(data.messages)) {
        let last = lastIdRef.current
        for (const m of data.messages as ChatMessage[]) {
          if (m.id > last) last = m.id
        }
        if (last > lastIdRef.current) {
          lastIdRef.current = last
          setMessages((prev) => {
            const known = new Set(prev.filter((x) => x.id > 0).map((x) => x.id))
            const fresh = (data.messages as ChatMessage[]).filter((m) => !known.has(m.id))
            return fresh.length > 0 ? [...prev, ...fresh] : prev
          })
        }
        if (typeof data.takenOver === "boolean") setTakenOver(data.takenOver)
      }
    } catch {}
  }, [])

  useEffect(() => {
    if (!open || hydrated) return
    const sid = ensureSessionId()
    sessionIdRef.current = sid
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHydrated(true)
    syncMessages()
  }, [open, hydrated, syncMessages])

  useEffect(() => {
    if (!open || !hydrated) return
    syncMessages()
    const t = setInterval(syncMessages, 4000)
    return () => clearInterval(t)
  }, [open, hydrated, syncMessages])

  useEffect(() => {
    if (stickToBottomRef.current) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }
  }, [messages, loading, showQuoteForm])

  const handleChatScroll = () => {
    const el = chatScrollRef.current
    if (!el) return
    // Only auto-follow the newest message while the user is near the bottom.
    stickToBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80
  }

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  const dismissTeaser = useCallback(() => {
    setTeaser(false)
    try {
      localStorage.setItem(TEASER_STORAGE_KEY, String(Date.now()))
    } catch {}
  }, [])

  useEffect(() => {
    if (open) return
    try {
      const lastSeen = Number(localStorage.getItem(TEASER_STORAGE_KEY) || 0)
      if (lastSeen && Date.now() - lastSeen < TEASER_COOLDOWN_MS) return
    } catch {}
    const delay = TEASER_MIN_DELAY_MS + Math.random() * (TEASER_MAX_DELAY_MS - TEASER_MIN_DELAY_MS)
    const timer = window.setTimeout(() => {
      setTeaser(true)
      try {
        localStorage.setItem(TEASER_STORAGE_KEY, String(Date.now()))
      } catch {}
    }, delay)
    return () => window.clearTimeout(timer)
  }, [open])

  const lastMessage = messages[messages.length - 1]
  const awaitingTeam = takenOver && !loading && (!lastMessage || lastMessage.role !== "owner")
  const hasUserMessages = messages.some((m) => m.role === "user")

  const openQuoteForm = () => {
    setShowQuoteForm(true)
    setQuoteDone(false)
    setQuoteError("")
  }

  const sendMessage = async (presetText?: string) => {
    const text = (presetText ?? input).trim()
    if (!text || loading) return
    if (/^get a quote$/i.test(text)) {
      setInput("")
      openQuoteForm()
      return
    }
    setInput("")
    const userLocalId = nextLocalId()
    setMessages((prev) => [...prev, { id: userLocalId, role: "user", content: text }])

    setLoading(true)
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messagesForApi(), { role: "user", content: text }],
          session_id: sessionIdRef.current,
          page: window.location.pathname,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: nextLocalId(),
            role: "assistant",
            content: `Sorry, I'm having trouble connecting. Please try again or WhatsApp us on ${COMPANY.phone}.`,
          },
        ])
        return
      }
      if (!conversionTrackedRef.current) {
        conversionTrackedRef.current = true
        trackConversion({ type: "chat", label: "Live chat inquiry", details: text.slice(0, 200) })
      }
      // Server owns the transcript now — drop the optimistic bubble and pull the persisted rows.
      setMessages((prev) => prev.filter((m) => m.id !== userLocalId))
      if (typeof data.first_new_id === "number" && data.first_new_id > 0) {
        lastIdRef.current = data.first_new_id - 1
      }
      await syncMessages()
      if (data.content) {
        setMessages((prev) => {
          if (prev.some((m) => m.role === "assistant" && m.content === data.content)) return prev
          return [...prev, { id: nextLocalId(), role: "assistant", content: data.content }]
        })
      }
      if (data.takenOver) {
        setTakenOver(true)
        syncMessages()
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: nextLocalId(),
          role: "assistant",
          content: `Sorry, I'm having trouble connecting. Please try again or WhatsApp us on ${COMPANY.phone}.`,
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const submitQuote = async (event: React.FormEvent) => {
    event.preventDefault()
    if (quoteSubmitting) return
    const name = quote.name.trim()
    const contact = quote.contact.trim()
    if (!name) {
      setQuoteError("Please add your name.")
      return
    }
    if (!isValidContact(contact)) {
      setQuoteError("Enter a valid email or WhatsApp number with country code.")
      return
    }
    setQuoteSubmitting(true)
    setQuoteError("")
    try {
      const isEmail = contact.includes("@")
      const res = await fetch("/api/chat/identity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: sessionIdRef.current,
          name,
          email: isEmail ? contact : "",
          phone: isEmail ? "" : contact,
          dates: quote.dates.trim(),
          travellers: quote.travellers.trim(),
          page: window.location.pathname,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || "Could not send")
      if (typeof data.user_message_id === "number" && data.user_message_id > 0) {
        lastIdRef.current = Math.max(0, data.user_message_id - 1)
      }
      await syncMessages()
      if (data.content) {
        setMessages((prev) =>
          prev.some((m) => m.id === data.assistant_message_id || m.content === data.content)
            ? prev
            : [
                ...prev,
                {
                  id: Number(data.assistant_message_id) || nextLocalId(),
                  role: "assistant",
                  content: data.content,
                },
              ]
        )
      }
      setQuoteDone(true)
      setShowQuoteForm(false)
      setQuote({ name: "", contact: "", dates: "", travellers: "" })
      trackConversion({
        type: "chat",
        label: "Chat quote request",
        details: `${name} · ${contact} · ${quote.dates || "dates TBC"} · ${quote.travellers || "travellers TBC"}`.slice(0, 200),
      })
    } catch {
      setQuoteError("Sorry, that did not send. Please try again or WhatsApp us below.")
    } finally {
      setQuoteSubmitting(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const handleWhatsApp = () => {
    trackConversion({ type: "chat", label: "WhatsApp from chat", details: pathname })
  }

  // Keep admin and sign-in pages on their legacy UI — no public chat there.
  if (pathname.startsWith("/admin") || pathname.startsWith("/sign-in")) return null

  return (
    <>
      {/* Floating launcher */}
      {!open && (
        <>
          <AnimatePresence>
            {teaser && (
              <motion.div
                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.96 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="floating-chat-teaser fixed bottom-44 left-4 right-4 z-40 w-auto sm:left-auto sm:right-6 sm:w-72 overflow-hidden rounded-2xl bg-[#06101C] shadow-2xl shadow-black/40 ring-1 ring-white/10"
              >
                <span className="block h-1 bg-gradient-to-r from-[#F5A623] via-[#F7CE84] to-[#F5A623]" />
                <div className="relative px-5 pt-5 pb-5">
                  <button
                    onClick={dismissTeaser}
                    className="absolute top-4 right-4 w-6 h-6 rounded-full text-[#FBFCFE]/40 hover:text-[#FBFCFE] hover:bg-white/5 flex items-center justify-center transition-colors"
                    aria-label="Dismiss"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                  <h3 className="font-display text-lg leading-snug text-[#FBFCFE] pr-7">
                    Planning a safari? Get a free tailored itinerary.
                  </h3>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#FBFCFE]/70">
                    Ask anything — best time to travel, which park, honeymoon or family ideas. Instant answers,
                    with a Nairobi specialist ready to help.
                  </p>
                  <button
                    onClick={() => {
                      dismissTeaser()
                      setOpen(true)
                    }}
                    className="mt-4 w-full h-10 rounded-full bg-accent text-white text-xs font-bold tracking-wide shadow-lg shadow-black/25 hover:bg-accent/90 hover:scale-[1.02] transition-all"
                  >
                    Start planning
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            onClick={() => {
              dismissTeaser()
              setOpen(true)
            }}
            className="floating-chat-launcher fixed bottom-24 right-4 sm:right-6 z-40 group flex items-center gap-2.5"
            aria-label="Open safari chat"
          >
            <span className="hidden sm:inline-flex items-center h-11 pl-4 pr-5 rounded-2xl bg-[#06101C] shadow-xl shadow-black/20 ring-1 ring-white/10 text-sm font-semibold text-[#FBFCFE] group-hover:ring-accent/60 transition-all">
              Ask a safari expert
            </span>
            <span className="relative inline-flex w-14 h-14 shrink-0">
              {teaser && <span className="absolute inset-0 rounded-full bg-accent/40 animate-ping" />}
              <span className="relative flex w-14 h-14 items-center justify-center rounded-full gradient-primary text-white shadow-lg shadow-black/30 group-hover:scale-110 group-hover:shadow-black/50 transition-all duration-300">
                <HeadphonesIcon className="w-6 h-6" />
              </span>
              <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-[#6FBF8B] ring-2 ring-[#06101C]" />
            </span>
          </button>
        </>
      )}

      {/* Chat panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            role="dialog"
            aria-label="Safari chat assistant"
            className="floating-chat-panel fixed bottom-24 left-4 right-4 sm:left-auto sm:right-6 z-[60] w-auto sm:w-[380px] sm:max-w-[calc(100vw-2rem)] h-[620px] max-h-[calc(100dvh-150px)] bg-card rounded-3xl shadow-2xl shadow-black/20 ring-1 ring-border flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="relative shrink-0 overflow-hidden px-4 pt-4 pb-3 bg-[#06101C]">
              <span className="absolute -top-10 -right-8 w-32 h-32 rounded-full bg-accent/20 blur-md" />
              <span className="absolute -bottom-14 -left-10 w-36 h-36 rounded-full bg-white/5 blur-md" />
              <div className="relative flex items-center gap-3">
                <div className="relative shrink-0">
                  <div className="w-11 h-11 rounded-full bg-white/10 backdrop-blur ring-2 ring-white/20 flex items-center justify-center text-white text-sm font-bold">
                    RSG
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#6FBF8B] ring-2 ring-[#06101C] animate-pulse" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-display font-normal text-white leading-tight tracking-tight">
                    Ready Set Go Safaris
                  </p>
                  <p className="text-[10px] text-white/70 mt-0.5 flex items-center gap-1.5 truncate">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#6FBF8B] animate-pulse" />
                    {takenOver ? "A Nairobi specialist has joined" : "Instant answers · human backup"}
                  </p>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center transition-colors"
                  aria-label="Close chat"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="relative mt-2.5 text-[10px] font-medium text-white/70 truncate">
                Masai Mara · Serengeti · Kilimanjaro · Zanzibar · Diani
              </p>
            </div>

            {/* Messages */}
            <div
              ref={chatScrollRef}
              onScroll={handleChatScroll}
              className="flex-1 overflow-y-auto px-4 py-4 bg-secondary/30 [scrollbar-width:thin] overscroll-contain"
            >
              <div className="space-y-3">
                {/* Page-aware intro (presentational, not stored) */}
                <div className="flex items-end gap-2">
                  <span className="shrink-0 mt-1 w-7 h-7 rounded-full bg-accent text-white shadow-md shadow-accent/25 flex items-center justify-center">
                    <Sparkles className="w-3.5 h-3.5" />
                  </span>
                  <div className="max-w-[82%]">
                    <div className="whitespace-pre-wrap break-words text-sm leading-relaxed px-4 py-2.5 rounded-2xl rounded-bl-sm bg-card ring-1 ring-border text-foreground shadow-sm">
                      <MessageText content={greeting} />
                    </div>
                  </div>
                </div>

                {!hasUserMessages && !showQuoteForm && (
                  <div className="flex flex-wrap gap-1.5 pl-9">
                    {QUICK_REPLIES.map((reply) => (
                      <button
                        key={reply}
                        onClick={() => {
                          if (reply.toLowerCase() === "get a quote") openQuoteForm()
                          else sendMessage(reply)
                        }}
                        className="text-[11px] font-medium px-2.5 py-1.5 rounded-full bg-card ring-1 ring-border text-foreground/80 hover:ring-accent/60 hover:text-foreground transition-all"
                      >
                        {reply}
                      </button>
                    ))}
                  </div>
                )}

                <AnimatePresence initial={false}>
                  {messages.map((msg, index) => (
                    <motion.div
                      key={`${msg.id}-${index}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className={`flex items-end gap-2 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      {msg.role !== "user" && (
                        <span
                          className={`shrink-0 mt-1 w-7 h-7 rounded-full flex items-center justify-center shadow-md ${
                            msg.role === "owner"
                              ? "bg-primary text-primary-foreground shadow-primary/25"
                              : "bg-accent text-white shadow-accent/25"
                          }`}
                        >
                          <HeadphonesIcon className="w-3.5 h-3.5" />
                        </span>
                      )}
                      <div
                        className={`flex flex-col max-w-[78%] ${
                          msg.role === "user" ? "items-end" : "items-start"
                        }`}
                      >
                        {msg.role === "owner" && (
                          <span className="inline-flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wider text-primary mb-1">
                            Ready Set Go Team
                          </span>
                        )}
                        <div
                          className={`whitespace-pre-wrap break-words text-sm leading-relaxed px-4 py-2.5 rounded-2xl ${
                            msg.role === "user"
                              ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 rounded-br-sm"
                              : msg.role === "owner"
                                ? "bg-primary/10 ring-1 ring-primary/20 text-foreground rounded-bl-sm"
                                : "bg-card ring-1 ring-border text-foreground shadow-sm rounded-bl-sm"
                          }`}
                        >
                          <MessageText content={msg.content} />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {loading && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-end gap-2"
                  >
                    <span className="shrink-0 mt-1 w-7 h-7 rounded-full bg-accent flex items-center justify-center text-white shadow-md shadow-accent/25">
                      <HeadphonesIcon className="w-3.5 h-3.5" />
                    </span>
                    <div className="rounded-2xl rounded-bl-sm px-4 py-3 bg-card ring-1 ring-border shadow-sm">
                      <span className="flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce" />
                        <span className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce [animation-delay:0.15s]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce [animation-delay:0.3s]" />
                      </span>
                    </div>
                  </motion.div>
                )}

                {awaitingTeam && (
                  <div className="flex items-end gap-2">
                    <span className="shrink-0 mt-1 w-7 h-7 rounded-full bg-primary flex items-center justify-center text-primary-foreground shadow-md shadow-primary/25">
                      <HeadphonesIcon className="w-3.5 h-3.5" />
                    </span>
                    <div className="rounded-2xl rounded-bl-sm px-4 py-3 bg-primary/10 ring-1 ring-primary/20">
                      <div className="flex items-center gap-2 text-sm text-foreground">
                        <span className="flex gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" />
                          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce [animation-delay:0.15s]" />
                          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce [animation-delay:0.3s]" />
                        </span>
                        A travel specialist is replying...
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Conversion area: quote form or CTAs */}
            <div className="shrink-0 px-3 pt-2 bg-card border-t border-border">
              {quoteDone ? (
                <div className="flex items-center gap-2 rounded-xl bg-[#6FBF8B]/10 ring-1 ring-[#6FBF8B]/30 px-3 py-2">
                  <span className="w-6 h-6 rounded-full bg-[#6FBF8B] text-white flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  <p className="text-[11px] leading-snug text-foreground">
                    Request received. A Nairobi specialist will reply within 24 hours.
                  </p>
                </div>
              ) : showQuoteForm ? (
                <form onSubmit={submitQuote} className="space-y-2 pb-1">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-semibold text-foreground flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-accent" />
                      Free tailored quote · no obligation
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowQuoteForm(false)}
                      className="text-[10px] text-muted-foreground hover:text-foreground"
                    >
                      Cancel
                    </button>
                  </div>
                  <input
                    value={quote.name}
                    onChange={(e) => setQuote((q) => ({ ...q, name: e.target.value }))}
                    placeholder="Your name"
                    aria-label="Your name"
                    className="w-full h-9 rounded-xl bg-secondary ring-1 ring-border px-3 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                    <input
                      value={quote.contact}
                      onChange={(e) => setQuote((q) => ({ ...q, contact: e.target.value }))}
                      placeholder="Email or WhatsApp number"
                      aria-label="Email or WhatsApp number"
                      className="w-full h-9 rounded-xl bg-secondary ring-1 ring-border pl-8 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="relative">
                      <CalendarDays className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                      <input
                        value={quote.dates}
                        onChange={(e) => setQuote((q) => ({ ...q, dates: e.target.value }))}
                        placeholder="Dates / month"
                        aria-label="Travel dates or month"
                        className="w-full h-9 rounded-xl bg-secondary ring-1 ring-border pl-8 pr-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                      />
                    </div>
                    <div className="relative">
                      <Users className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                      <input
                        value={quote.travellers}
                        onChange={(e) => setQuote((q) => ({ ...q, travellers: e.target.value }))}
                        placeholder="Travellers"
                        aria-label="Number of travellers"
                        className="w-full h-9 rounded-xl bg-secondary ring-1 ring-border pl-8 pr-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                      />
                    </div>
                  </div>
                  {quoteError && <p className="text-[10px] text-red-500">{quoteError}</p>}
                  <button
                    type="submit"
                    disabled={quoteSubmitting}
                    className="w-full h-9 rounded-xl bg-accent text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-accent/25 hover:bg-accent/90 transition-all disabled:opacity-50"
                  >
                    {quoteSubmitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        Send my request
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                  <p className="text-[9px] text-muted-foreground text-center">
                    A Nairobi specialist replies within 24 hours. Your details stay private.
                  </p>
                </form>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={openQuoteForm}
                    className="flex-1 h-9 rounded-xl bg-accent text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-accent/20 hover:bg-accent/90 transition-all"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Get a tailored quote
                  </button>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleWhatsApp}
                    className="h-9 px-3 rounded-xl bg-[#25D366] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-[#25D366]/25 hover:brightness-105 transition-all"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    WhatsApp
                  </a>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="shrink-0 px-3 pt-2 pb-2.5 bg-card border-t border-border">
              <div className="flex items-center gap-2 pl-4 pr-1.5 py-1.5 rounded-2xl bg-secondary ring-1 ring-border focus-within:ring-2 focus-within:ring-primary/30 transition-all">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask about safaris, dates, prices..."
                  className="flex-1 h-9 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none border-0"
                  aria-label="Type your travel question"
                />
                <button
                  onClick={() => sendMessage()}
                  disabled={loading || !input.trim()}
                  className="w-9 h-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0 shadow-md shadow-primary/20 hover:scale-105 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
                  aria-label="Send message"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
              <p className="mt-2 text-[10px] text-muted-foreground flex items-center justify-center gap-1">
                <Phone className="w-3 h-3" />
                Mon–Sat 8:00–18:00 EAT · {COMPANY.phone}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
