"use client"

import { useEffect, useRef, useState } from "react"
import {
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  KeyRound,
  ChevronLeft,
  Mail,
  Lock,
  Sparkles,
  QrCode,
} from "lucide-react"
import { getBrowserClient } from "@/lib/supabase-browser"

const BRAND = "Ready Set Go Tours"

// sessionStorage key guarding against /admin -> /sign-in redirect loops.
const LOOP_KEY = "rsg-signin-redirects"
const MAX_REDIRECTS = 3

/**
 * Turn a non-OK login response into something the user can actually act on.
 * Raw "Forbidden" / bare 429s were previously surfaced verbatim and read as
 * a broken sign-in rather than a throttle.
 */
function describeLoginError(status: number, serverMessage?: string): string {
  if (serverMessage && !/^(Forbidden|Invalid request)$/.test(serverMessage)) {
    if (status === 429) return `Too many attempts — ${serverMessage}`
    return serverMessage
  }
  switch (status) {
    case 403:
      return "Request blocked. Please reload the page and try again."
    case 429:
      return "Too many sign-in attempts. Wait a couple of minutes, then try again."
    case 401:
      return "Invalid email or password."
    default:
      return "Unable to sign in. Please try again."
  }
}

/**
 * Persist the session handed back by the auth routes into the shared browser
 * client. This writes the Supabase cookies with the exact storage format the
 * middleware and admin panel read, so a successful password (or MFA) step can
 * never be lost between the API response and the /admin navigation.
 */
async function persistSession(
  tokens: { access_token?: string; refresh_token?: string } | null | undefined
): Promise<boolean> {
  if (!tokens?.access_token || !tokens?.refresh_token) return false
  const { error } = await getBrowserClient().auth.setSession({
    access_token: tokens.access_token,
    refresh_token: tokens.refresh_token,
  })
  return !error
}

/** Confirm the session actually made it into the browser cookie store. */
async function hasStoredSession(): Promise<boolean> {
  const {
    data: { session },
  } = await getBrowserClient().auth.getSession()
  return !!session
}

export default function SignInPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [mfaRequired, setMfaRequired] = useState(false)
  const [factorId, setFactorId] = useState("")
  const [code, setCode] = useState("")
  const [mfaLoading, setMfaLoading] = useState(false)
  const codeRef = useRef<HTMLInputElement>(null)
  // Set while the form is being submitted so the mount check below can never
  // race a sign-in that is already in flight.
  const submittingRef = useRef(false)

  useEffect(() => {
    let active = true

    // Validate the stored session instead of trusting getSession(), which
    // happily returns a cached session that is already expired or whose
    // refresh token has been rotated away. Redirecting on that stale session
    // is what caused the /admin -> /sign-in bounce.
    ;(async () => {
      const supabase = getBrowserClient()
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser()
      if (!active || submittingRef.current) return

      if (error || !user) {
        // Nothing valid to resume — just show the form. Do NOT call signOut()
        // here: with a stale cookie its cleanup can land after a quick/autofilled
        // login and wipe the fresh session, which was the first-attempt bounce.
        try {
          sessionStorage.removeItem(LOOP_KEY)
        } catch {}
        return
      }

      // Account has a verified authenticator but this session has not
      // completed the code step yet — resume it instead of redirecting.
      const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
      if (!active || submittingRef.current) return
      if (aal?.nextLevel === "aal2" && aal.currentLevel !== "aal2") {
        const { data: factors } = await supabase.auth.mfa.listFactors()
        if (!active || submittingRef.current) return
        const verified = factors?.totp.find((f) => f.status === "verified")
        if (verified) {
          setFactorId(verified.id)
          setMfaRequired(true)
          return
        }
        setError("Your 2FA setup needs attention — open Admin → Security to finish it.")
        return
      }

      // Last-resort loop guard. Trips only after several *consecutive*
      // bounces, and clears itself so the next attempt starts fresh.
      try {
        const count = Number(sessionStorage.getItem(LOOP_KEY) || 0)
        if (count >= MAX_REDIRECTS) {
          sessionStorage.removeItem(LOOP_KEY)
          setError("Still having trouble? Sign out and sign back in, or clear your browser cache.")
          return
        }
        sessionStorage.setItem(LOOP_KEY, String(count + 1))
      } catch {}

      if (active && !submittingRef.current) window.location.href = "/admin"
    })()

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (mfaRequired) codeRef.current?.focus()
  }, [mfaRequired])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (submittingRef.current) return
    submittingRef.current = true
    setError("")
    setLoading(true)

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })

      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        setError(describeLoginError(res.status, data.error))
        return
      }

      // Save the new session in the browser before navigating anywhere. The
      // middleware and admin panel read the session from the browser cookie
      // store, so this is the step that guarantees the first attempt lands in
      // /admin instead of bouncing back to this form.
      if (data.session && !(await persistSession(data.session))) {
        setError(
          "We couldn't save your sign-in on this device. Enable cookies for this site, then try again."
        )
        return
      }

      if (data.mfaRequired) {
        // The login route already resolved the factor — use it instead of
        // asking the browser to list factors again (that second round trip
        // sometimes raced the new cookie and reported "setup incomplete").
        let id = typeof data.factorId === "string" ? data.factorId : ""

        if (!id) {
          const { data: factors } = await getBrowserClient().auth.mfa.listFactors()
          id = factors?.totp.find((f) => f.status === "verified")?.id || ""
        }

        if (!id) {
          setError("Your 2FA setup is incomplete — finish it in Admin → Security, then sign in again.")
          setMfaRequired(false)
          return
        }

        if (!(await hasStoredSession())) {
          setError("We couldn't start the 2FA step. Enable cookies for this site, then try again.")
          return
        }

        setFactorId(id)
        setMfaRequired(true)
        setCode("")
        return
      }

      if (!(await hasStoredSession())) {
        setError("Sign-in didn't stick. Enable cookies for this site, then try again.")
        return
      }

      try {
        sessionStorage.removeItem(LOOP_KEY)
      } catch {}
      window.location.href = "/admin"
    } catch {
      setError("Network error — please try again.")
    } finally {
      setLoading(false)
      submittingRef.current = false
    }
  }

  async function handleMfaSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (submittingRef.current) return
    submittingRef.current = true
    setError("")
    setMfaLoading(true)

    try {
      const res = await fetch("/api/auth/mfa-verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ factorId, code }),
      })

      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        setError(describeLoginError(res.status, data.error))
        setCode("")
        codeRef.current?.focus()
        return
      }

      // Persist the upgraded (aal2) session on the client so /admin does not
      // see the pre-2FA cookie and send the user back to the code step.
      if (data.session && !(await persistSession(data.session))) {
        setError("We couldn't save your verified session. Enable cookies for this site, then try again.")
        return
      }

      if (!(await hasStoredSession())) {
        setError("Verification didn't stick. Enable cookies for this site, then try again.")
        return
      }

      try {
        sessionStorage.removeItem(LOOP_KEY)
      } catch {}
      window.location.href = "/admin"
    } catch {
      setError("Network error — please try again.")
    } finally {
      setMfaLoading(false)
      submittingRef.current = false
    }
  }

  return (
    <div className="relative min-h-dvh flex items-center justify-center overflow-hidden bg-gradient-to-br from-sky-50 via-white to-emerald-50 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900 px-4 py-10">
      {/* Decorative background */}
      <div className="pointer-events-none absolute -top-32 -left-24 h-[28rem] w-[28rem] rounded-full bg-sky-400/20 dark:bg-sky-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-20 h-[30rem] w-[30rem] rounded-full bg-emerald-400/20 dark:bg-emerald-500/10 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 right-[8%] h-72 w-72 rounded-full bg-amber-300/20 dark:bg-amber-500/10 blur-3xl" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,white_80%)] dark:bg-[radial-gradient(circle_at_center,transparent_0%,#020617_80%)] opacity-60" />

      <div className="relative w-full max-w-md">
        <div className="rounded-2xl border border-white/60 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl shadow-2xl shadow-sky-900/10 dark:shadow-black/40">
          {/* Header */}
          <div className="pt-10 px-8 text-center space-y-4">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-sky-500/30">
              {mfaRequired ? (
                <QrCode className="w-7 h-7 text-white" />
              ) : (
                <span className="text-white font-bold text-xl">RS</span>
              )}
            </div>
            <div className="space-y-1.5">
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                {mfaRequired ? "Two-Factor Authentication" : "Welcome back"}
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {mfaRequired
                  ? "Enter the 6-digit code from your authenticator app"
                  : "Sign in to the admin panel"}
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/10 dark:bg-sky-500/15 border border-sky-200/60 dark:border-sky-500/20 px-3 py-1 text-[11px] font-medium text-sky-700 dark:text-sky-300">
              <Sparkles className="size-3" />
              {BRAND}
            </div>
          </div>

          {/* Divider */}
          <div className="mx-8 my-6 border-t border-slate-200/70 dark:border-slate-800" />

          {/* Body */}
          <div className="px-8 pb-10">
            {!mfaRequired ? (
              <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                  <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800">
                    <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                  </div>
                )}

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@example.com"
                      autoComplete="username"
                      required
                      className="w-full h-12 pl-10 pr-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-950/50 text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/30 outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      autoComplete="current-password"
                      required
                      className="w-full h-12 pl-10 pr-11 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-950/50 text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/30 outline-none transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                      tabIndex={-1}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-12 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-400 hover:from-sky-600 hover:to-cyan-500 text-white text-sm font-semibold shadow-md shadow-sky-500/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all"
                >
                  {loading && <Loader2 className="size-4 animate-spin" />}
                  {loading ? "Signing in..." : "Sign In"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleMfaSubmit} className="space-y-5">
                {error && (
                  <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800">
                    <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                  </div>
                )}

                <div>
                  <label htmlFor="mfa-code" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Authenticator code
                  </label>
                  <input
                    id="mfa-code"
                    ref={codeRef}
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="000000"
                    required
                    className="w-full h-12 px-4 text-center text-2xl tracking-[0.5em] font-mono rounded-xl border border-sky-200 dark:border-slate-700 bg-white/70 dark:bg-slate-950/50 text-slate-900 dark:text-white placeholder:text-slate-300 dark:placeholder:text-slate-600 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/30 outline-none transition-all"
                  />
                  <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
                    Open your authenticator app and enter the current 6-digit code for{" "}
                    <span className="font-medium text-slate-500 dark:text-slate-400">{BRAND}</span>.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={mfaLoading || code.length !== 6}
                  className="w-full h-12 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-400 hover:from-sky-600 hover:to-cyan-500 text-white text-sm font-semibold shadow-md shadow-sky-500/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all"
                >
                  {mfaLoading && <Loader2 className="size-4 animate-spin" />}
                  {mfaLoading ? "Verifying..." : "Verify & Continue"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMfaRequired(false)
                    setError("")
                  }}
                  className="w-full flex items-center justify-center gap-1 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                >
                  <ChevronLeft className="size-3" />
                  Back to sign in
                </button>
              </form>
            )}

            {!mfaRequired && (
              <div className="mt-8 grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800 px-2 py-3 text-center">
                  <ShieldCheck className="mx-auto size-4 text-sky-500 mb-1" />
                  <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">Password protected</p>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800 px-2 py-3 text-center">
                  <KeyRound className="mx-auto size-4 text-emerald-500 mb-1" />
                  <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">2FA ready</p>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800 px-2 py-3 text-center">
                  <Lock className="mx-auto size-4 text-amber-500 mb-1" />
                  <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">Secure access</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400 dark:text-slate-600">
          Protected access for authorized team members only
        </p>
      </div>
    </div>
  )
}