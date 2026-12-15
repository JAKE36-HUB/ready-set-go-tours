"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const AUTO_HIDE_MS = 12000;

/**
 * Shows a small, non-blocking spinner from the moment an internal link is
 * clicked until the new route commits. App Router's loading.tsx only covers
 * server waits, so this closes the gap for static/client navigations too.
 */
export function NavigationSpinner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, setPending] = useState(false);
  const routeRef = useRef(`${pathname}?${searchParams.toString()}`);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const route = `${pathname}?${searchParams.toString()}`;
    if (routeRef.current !== route) {
      routeRef.current = route;
      setPending(false);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    }
  }, [pathname, searchParams]);

  useEffect(() => {
    const start = () => {
      setPending(true);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setPending(false);
        timerRef.current = null;
      }, AUTO_HIDE_MS);
    };

    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a");
      if (!anchor) return;
      if (anchor.hasAttribute("download")) return;
      if (anchor.target && anchor.target !== "_self" && anchor.target !== "") return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || /^(mailto:|tel:|sms:|javascript:)/i.test(href)) return;

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;

      const current = window.location.pathname + window.location.search;
      if (url.pathname + url.search === current) return;
      start();
    };

    const onPopState = () => start();

    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  if (!pending) return null;

  return (
    <div className="route-pending" role="status" aria-live="polite">
      <div className="route-pending-bar" aria-hidden="true" />
      <div className="route-pending-pill">
        <span className="route-pending-spinner" aria-hidden="true" />
        <span>Loading your safari...</span>
        <span className="sr-only">Please wait while the next page loads.</span>
      </div>
    </div>
  );
}
