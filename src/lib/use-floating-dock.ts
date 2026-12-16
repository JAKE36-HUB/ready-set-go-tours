"use client"

import { useEffect } from "react"

export type FloatingDockKind = "home" | "package"

/**
 * Lets the fixed mobile booking bars tell the independently-mounted floating
 * widgets (WhatsApp, chat, scroll-to-top) to move out of the way. A single
 * data attribute on <html> avoids cross-component state or extra providers.
 */
export function useFloatingDock(kind: FloatingDockKind, visible: boolean) {
  useEffect(() => {
    const root = document.documentElement
    if (visible) {
      root.dataset.mobileCta = kind
    } else if (root.dataset.mobileCta === kind) {
      delete root.dataset.mobileCta
    }
    return () => {
      if (root.dataset.mobileCta === kind) delete root.dataset.mobileCta
    }
  }, [kind, visible])
}

/** Hides competing floating launchers while the cookie notice is on screen. */
export function useCookieNoticeFlag(visible: boolean) {
  useEffect(() => {
    const root = document.documentElement
    if (visible) {
      root.dataset.cookieNotice = "true"
    } else {
      delete root.dataset.cookieNotice
    }
    return () => {
      delete root.dataset.cookieNotice
    }
  }, [visible])
}
