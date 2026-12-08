"use client"

import { createContext, useContext, useEffect, useState } from "react"
import type { Session, User } from "@supabase/supabase-js"
import { getBrowserClient } from "@/lib/supabase-browser"

type AuthState = {
  session: Session | null
  user: User | null
  isLoading: boolean
}

const AuthContext = createContext<AuthState>({
  session: null,
  user: null,
  isLoading: true,
})

export function SupabaseProvider({
  children,
  initialUser = null,
}: {
  children: React.ReactNode
  /** User validated by the server (admin layout) so the shell never flashes signed out. */
  initialUser?: User | null
}) {
  const [state, setState] = useState<AuthState>({
    session: null,
    user: initialUser,
    isLoading: !initialUser,
  })

  useEffect(() => {
    const supabase = getBrowserClient()
    let active = true

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!active) return
      setState((prev) => {
        // Do not overwrite a server-validated user with a transient null while
        // the browser client is still reading its cookie. A real sign-out is
        // reported through onAuthStateChange below.
        if (session) return { session, user: session.user, isLoading: false }
        return { session: prev.session, user: prev.user, isLoading: false }
      })
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return
      // INITIAL_SESSION can race the first getSession(); ignore it and let the
      // explicit read above decide. Every other event is authoritative.
      if (event === "INITIAL_SESSION") return
      setState({ session, user: session?.user ?? null, isLoading: false })
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>
}

export const useSupabase = () => useContext(AuthContext)
