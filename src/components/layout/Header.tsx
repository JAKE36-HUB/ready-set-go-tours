"use client"

import { useState, useEffect, useRef } from "react"
import dynamic from "next/dynamic"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Compass, Menu, Search, Phone, Moon, Sun, ChevronDown, X, MessageCircle, ArrowRight, HeartHandshake, MapPin, Sparkles } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetClose } from "@/components/ui/sheet"
import { COMPANY, PLAN_SAFARI_ROUTE, whatsappLink } from "@/lib/constants"
import { SITE_NAV_ITEMS } from "@/lib/nav-items"
import { HOLIDAY_THEME_ENABLED } from "@/lib/holiday"
import { cn } from "@/lib/utils"

const SearchModal = dynamic(
  () => import("@/components/layout/SearchModal").then((m) => m.SearchModal),
  { ssr: false }
)

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)
  const [search, setSearch] = useState("")
  const closeTimer = useRef<number | null>(null)
  const { theme, setTheme } = useTheme()

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setMounted(true) }, [])
  const pathname = usePathname()
  const transparent = !scrolled && pathname === "/"

  // Track the query string so filtered links such as ?country=kenya can show an active state.
  useEffect(() => {
    const syncSearch = () => setSearch(window.location.search)
    syncSearch()
    window.addEventListener("popstate", syncSearch)
    return () => window.removeEventListener("popstate", syncSearch)
  }, [pathname])

  const isNavLinkActive = (href: string) => {
    const [hrefPath, hrefQuery] = href.split("?")
    if (pathname !== hrefPath) return false
    const query = hrefQuery ? `?${hrefQuery}` : ""
    return search === query
  }

  const handleNavClick = (href: string) => {
    const query = href.split("?")[1]
    setSearch(query ? `?${query}` : "")
    // Close any open desktop dropdown immediately (pathname may stay the same
    // when only the ?country= / ?type= query changes).
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current)
      closeTimer.current = null
    }
    setActiveDropdown(null)
  }

  // Give the pointer a short grace period when it leaves a nav item, so moving
  // down into the dropdown (or a slight overshoot) does not dismiss it.
  const openDropdown = (href: string) => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current)
      closeTimer.current = null
    }
    setActiveDropdown(href)
  }

  const closeDropdown = (delay = 200) => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(() => {
      setActiveDropdown(null)
      closeTimer.current = null
    }, delay)
  }

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    setMobileMenuOpen(false)
    setSearchOpen(false)
    setActiveDropdown(null)
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [pathname])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSearchOpen(false)
        setActiveDropdown(null)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  // Cmd/Ctrl+K opens search from anywhere on the page.
  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setSearchOpen((open) => !open)
      }
    }
    window.addEventListener("keydown", handleShortcut)
    return () => window.removeEventListener("keydown", handleShortcut)
  }, [])

  const whatsappUrl = whatsappLink()

  // Shared pill treatment for desktop nav items. Highlighted items get a rich
  // navy gradient with a soft shadow (or a crisp white pill over the
  // transparent homepage header) instead of a flat block with an underline.
  const navPillClass = (highlighted: boolean) =>
    cn(
      "relative flex items-center rounded-full transition-all duration-300",
      highlighted
        ? transparent
          ? "bg-white/95 text-primary shadow-[0_12px_30px_-12px_rgba(0,0,0,0.55)] ring-1 ring-white/60"
          : "bg-[linear-gradient(135deg,#0B2A4A_0%,#16426C_55%,#1E5284_100%)] text-white shadow-[0_12px_26px_-12px_rgba(11,42,74,0.8)] ring-1 ring-white/15"
        : transparent
          ? "text-white/85 hover:bg-white/15 hover:text-white"
          : "text-foreground/75 hover:bg-primary/[0.07] hover:text-primary"
    )

  return (
    <>
      <header
        className={cn(
          "header-drop fixed top-0 left-0 right-0 z-50 transition-all duration-300",
          scrolled
            ? "border-b border-border/70 bg-background/90 backdrop-blur-xl shadow-[0_10px_40px_-28px_rgba(11,42,74,0.45)]"
            : transparent
              ? "bg-gradient-to-b from-black/45 via-black/10 to-transparent"
              : "border-b border-transparent bg-background/70 backdrop-blur-xl"
        )}
      >
        {HOLIDAY_THEME_ENABLED && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[3px]"
            style={{
              backgroundImage:
                "linear-gradient(90deg,#B3261E,#0F5132 32%,#F5A623 66%,#B3261E)",
            }}
          />
        )}
        <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between px-4 sm:h-20 sm:px-6 lg:px-8">
          <Link href="/" className="relative flex items-center gap-2.5 group shrink-0">
            {HOLIDAY_THEME_ENABLED && (
              <FestiveHat className="pointer-events-none absolute -right-3 -top-1.5 h-4 w-5 rotate-[14deg] drop-shadow-[0_1px_1px_rgba(0,0,0,0.25)] sm:-right-4 sm:-top-2 sm:h-5 sm:w-6" />
            )}
            <Image
              src="/logo.png"
              alt="Ready Set Go Safaris"
              width={280}
              height={133}
              className={cn(
                "h-10 w-auto object-contain transition-all duration-300 sm:h-14",
                transparent && "brightness-0 invert"
              )}
              priority
            />
          </Link>

          <nav
            className={cn(
              "hidden lg:flex items-center gap-0.5 rounded-full border px-1.5 py-1.5 backdrop-blur-md transition-colors duration-300",
              transparent ? "border-white/15 bg-white/10" : "border-border/70 bg-card/60"
            )}
          >
            {SITE_NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
              const hasChildren = item.children && item.children.length > 0

              return (
                <div
                  key={item.href}
                  className="relative"
                  onMouseEnter={() => (hasChildren ? openDropdown(item.href) : closeDropdown())}
                  onMouseLeave={() => hasChildren && closeDropdown()}
                >
                  {hasChildren ? (
                    <>
                      {/* The label itself navigates (e.g. Safaris -> all safaris);
                          the chevron only opens the helper menu. This stops the
                          common confusion where clicking "Safaris" does nothing. */}
                      <div className={navPillClass(isActive || activeDropdown === item.href)}>
                        <Link
                          href={item.href}
                          prefetch={false}
                          onClick={() => handleNavClick(item.href)}
                          className="relative z-10 rounded-l-full py-2 pl-4 pr-1.5 text-[13px] font-semibold tracking-[0.01em]"
                          aria-current={isActive ? "page" : undefined}
                        >
                          {item.label}
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            activeDropdown === item.href
                              ? setActiveDropdown(null)
                              : openDropdown(item.href)
                          }
                          aria-expanded={activeDropdown === item.href}
                          aria-haspopup="true"
                          aria-label={`${item.label} menu — show options`}
                          className="group/chev relative z-10 cursor-pointer rounded-r-full py-2 pl-0.5 pr-3.5"
                        >
                          <span
                            className={cn(
                              "flex size-5 items-center justify-center rounded-full transition-all duration-300",
                              activeDropdown === item.href
                                ? "bg-white/15 text-current"
                                : transparent
                                  ? "bg-white/10 text-current group-hover/chev:bg-white/20"
                                  : "bg-black/[0.05] text-current group-hover/chev:bg-primary/10"
                            )}
                          >
                            <ChevronDown
                              className={cn(
                                "size-3.5 transition-transform duration-300",
                                activeDropdown === item.href && "rotate-180"
                              )}
                            />
                          </span>
                        </button>
                      </div>
                      {activeDropdown === item.href && (
                        item.groups ? (
                          <div className="fixed left-1/2 top-[4.5rem] z-50 w-[calc(100vw-2rem)] max-w-[780px] -translate-x-1/2 pt-3 sm:top-20">
                            <div className="dropdown-in max-h-[calc(100dvh-6.5rem)] overflow-y-auto rounded-[1.75rem] border border-border/70 bg-card shadow-[0_30px_80px_-28px_rgba(11,42,74,0.55)] ring-1 ring-black/[0.03]">
                              <div
                                aria-hidden="true"
                                className="h-1 w-full bg-gradient-to-r from-primary via-accent to-primary"
                              />
                              <p className="flex items-start gap-3 border-b border-border/60 bg-gradient-to-br from-primary/[0.08] via-accent/[0.07] to-transparent px-5 py-3.5 text-sm leading-relaxed text-muted-foreground">
                                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0B2A4A] to-[#1E5284] text-white shadow-[0_8px_18px_-8px_rgba(11,42,74,0.7)]">
                                  <HeartHandshake className="size-4" />
                                </span>
                                <span>
                                  <span className="font-medium text-foreground">New to safaris?</span>{" "}
                                  Start with a destination, then choose how you like to travel.
                                  You can change both on the next page — or tap{" "}
                                  <span className="font-medium text-foreground">All safaris</span> to browse everything.
                                </span>
                              </p>
                              <div className="grid grid-cols-3 gap-4 p-4 sm:gap-5 sm:p-5">
                                {item.groups.map((group, groupIndex) => (
                                  <div key={group.label} className="min-w-0">
                                    <p className="flex items-center gap-2 px-2 text-sm font-semibold text-foreground">
                                      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                                        {groupIndex === 0 ? (
                                          <MapPin className="size-3.5" />
                                        ) : groupIndex === 1 ? (
                                          <Sparkles className="size-3.5" />
                                        ) : (
                                          <HeartHandshake className="size-3.5" />
                                        )}
                                      </span>
                                      {group.label}
                                    </p>
                                    {group.helper ? (
                                      <p className="px-2 pb-1.5 pt-1 text-xs leading-relaxed text-muted-foreground">{group.helper}</p>
                                    ) : null}
                                    <div className="mt-1 space-y-1">
                                      {group.children.map((child) => (
                                        <Link
                                          key={`${child.href}-${child.label}`}
                                          href={child.href}
                                          prefetch={false}
                                          onClick={() => handleNavClick(child.href)}
                                          className={cn(
                                            "group/item relative flex items-start justify-between gap-2 rounded-2xl border px-3 py-2 transition-all duration-200",
                                            isNavLinkActive(child.href)
                                              ? "border-primary/25 bg-gradient-to-r from-primary/[0.12] to-accent/[0.09] text-primary shadow-[0_8px_20px_-14px_rgba(11,42,74,0.5)]"
                                              : "border-transparent text-foreground hover:translate-x-0.5 hover:border-primary/15 hover:bg-primary/[0.05]"
                                          )}
                                        >
                                          <span className="min-w-0">
                                            <span className="flex items-center gap-2 text-[13.5px] font-semibold leading-snug">
                                              {child.label}
                                              {isNavLinkActive(child.href) ? (
                                                <span className="size-1.5 shrink-0 rounded-full bg-accent" />
                                              ) : null}
                                            </span>
                                            {child.description ? (
                                              <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                                                {child.description}
                                              </span>
                                            ) : null}
                                          </span>
                                          <ArrowRight
                                            className={cn(
                                              "mt-0.5 size-3.5 shrink-0 transition-all duration-200",
                                              isNavLinkActive(child.href)
                                                ? "text-primary"
                                                : "text-primary/60 opacity-0 group-hover/item:translate-x-0.5 group-hover/item:opacity-100"
                                            )}
                                          />
                                        </Link>
                                      ))}
                                    </div>
                                  </div>
                                ))}
                              </div>
                              <div className="mx-4 mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/60 bg-gradient-to-r from-muted/70 via-muted/40 to-accent/[0.08] px-3.5 py-2.5 text-sm">
                                <span className="flex items-center gap-2 text-muted-foreground">
                                  <Sparkles className="size-3.5 shrink-0 text-accent" />
                                  Still deciding? We&apos;ll help you pick.
                                </span>
                                <span className="flex flex-wrap items-center gap-2">
                                  <Link
                                    href="/holiday-packages"
                                    prefetch={false}
                                    onClick={() => handleNavClick("/holiday-packages")}
                                    className="inline-flex items-center gap-1.5 rounded-full border border-primary/15 bg-card px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:text-primary"
                                  >
                                    Browse all safaris
                                  </Link>
                                  <Link
                                    href={PLAN_SAFARI_ROUTE}
                                    prefetch={false}
                                    onClick={() => handleNavClick(PLAN_SAFARI_ROUTE)}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-[linear-gradient(135deg,#0B2A4A,#1E5284)] px-3.5 py-1.5 text-xs font-semibold text-primary-foreground shadow-[0_6px_16px_-8px_rgba(11,42,74,0.8)] transition-all hover:-translate-y-0.5 hover:brightness-110"
                                  >
                                    Help me choose <ArrowRight className="size-3.5" />
                                  </Link>
                                </span>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="absolute left-1/2 top-full z-50 -translate-x-1/2 pt-3">
                            <div className="dropdown-in w-80 overflow-hidden rounded-[1.5rem] border border-border/70 bg-card shadow-[0_24px_60px_-24px_rgba(11,42,74,0.5)] ring-1 ring-black/[0.03]">
                              <div
                                aria-hidden="true"
                                className="h-1 w-full bg-gradient-to-r from-primary via-accent to-primary"
                              />
                              <div className="p-2">
                                {item.children!.map((child) => {
                                  const isChildActive = isNavLinkActive(child.href) || pathname === child.href.split("?")[0]
                                  return (
                                    <Link
                                      key={`${child.href}-${child.label}`}
                                      href={child.href}
                                      prefetch={false}
                                      onClick={() => handleNavClick(child.href)}
                                      className={cn(
                                        "group/item block rounded-2xl px-3.5 py-3 transition-all duration-200",
                                        isChildActive
                                          ? "bg-gradient-to-r from-primary/[0.12] to-accent/[0.09] text-primary"
                                          : "text-foreground/75 hover:translate-x-0.5 hover:bg-primary/[0.05] hover:text-foreground"
                                      )}
                                    >
                                      <span className="text-sm font-medium">{child.label}</span>
                                      {"description" in child && child.description ? (
                                        <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                                          {child.description}
                                        </span>
                                      ) : null}
                                    </Link>
                                  )
                                })}
                              </div>
                            </div>
                          </div>
                        )
                      )}
                    </>
                  ) : (
                    <Link
                      href={item.href}
                      prefetch={false}
                      onClick={() => handleNavClick(item.href)}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(navPillClass(isActive), "px-4 py-2 text-[13px] font-semibold tracking-[0.01em]")}
                    >
                      {item.label}
                    </Link>
                  )}
                </div>
              )
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSearchOpen(true)}
              className={cn(
                "hidden rounded-full sm:inline-flex",
                transparent ? "text-white/80 hover:bg-white/10 hover:text-white" : "text-foreground/70 hover:text-primary"
              )}
              aria-label="Search (Ctrl+K)"
              aria-keyshortcuts="Control+K Meta+K"
              title="Search (Ctrl+K)"
            >
              <Search className="w-4 h-4" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className={cn(
                "hidden rounded-full sm:inline-flex",
                transparent ? "text-white/80 hover:bg-white/10 hover:text-white" : "text-foreground/70 hover:text-primary"
              )}
              aria-label="Toggle dark mode"
            >
              {mounted ? (theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />) : <div className="w-4 h-4" />}
            </Button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "hidden xl:inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[13px] font-medium transition-all duration-200",
                transparent
                  ? "text-white/80 hover:bg-white/10 hover:text-white"
                  : "text-foreground/70 hover:bg-primary/10 hover:text-foreground"
              )}
            >
              <MessageCircle className="w-3.5 h-3.5 shrink-0" />
              <span className="whitespace-nowrap">WhatsApp an Expert</span>
            </a>

            <Link href={PLAN_SAFARI_ROUTE}>
              <Button className="hidden h-10 items-center gap-2 rounded-full bg-primary px-5 font-semibold text-primary-foreground shadow-none hover:bg-primary/90 sm:inline-flex">
                Plan My Safari
              </Button>
            </Link>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileMenuOpen(true)}
              className={cn("rounded-full lg:hidden", transparent ? "text-white hover:bg-white/10" : "text-foreground")}
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="right" className="w-full sm:max-w-sm p-0">
          <MobileNavContent
            onClose={() => setMobileMenuOpen(false)}
            onSearch={() => {
              setMobileMenuOpen(false)
              setSearchOpen(true)
            }}
            isNavLinkActive={isNavLinkActive}
            onNavClick={handleNavClick}
          />
        </SheetContent>
      </Sheet>

      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  )
}

function MobileNavContent({
  onClose,
  onSearch,
  isNavLinkActive,
  onNavClick,
}: {
  onClose: () => void
  onSearch: () => void
  isNavLinkActive: (href: string) => boolean
  onNavClick: (href: string) => void
}) {
  const pathname = usePathname()
  // Open the Safaris section automatically when the visitor is already
  // browsing safaris, so they don't have to hunt for the filters again.
  const [expandedItems, setExpandedItems] = useState<string[]>(() =>
    pathname.startsWith("/holiday-packages") ? ["/holiday-packages"] : []
  )

  const toggleExpanded = (href: string) => {
    setExpandedItems((prev) =>
      prev.includes(href) ? prev.filter((h) => h !== href) : [...prev, href]
    )
  }

  const whatsappUrl = whatsappLink()

  return (
    <div className="flex flex-col h-full bg-background">
      <div className="flex items-center justify-between p-4 border-b border-border">
        <Link href="/" className="flex items-center gap-2.5" onClick={onClose}>
          <div className="flex items-center justify-center w-9 h-9 rounded-xl gradient-primary text-white">
            <Compass className="w-4 h-4" />
          </div>
          <span className="font-display text-xl text-foreground">
            {COMPANY.shortName}
          </span>
        </Link>
        <SheetClose
          render={
            <Button variant="ghost" size="icon" aria-label="Close menu" />
          }
        >
          <X className="w-5 h-5" />
        </SheetClose>
      </div>

      <div className="px-4 pt-4 space-y-3">
        <button
          type="button"
          onClick={onSearch}
          className="flex min-h-12 w-full items-center gap-3 rounded-2xl border border-border bg-muted/50 px-4 text-left text-sm text-muted-foreground transition-colors hover:border-primary/30 hover:bg-muted hover:text-foreground"
        >
          <Search className="size-4 shrink-0" />
          <span className="flex-1">Search safaris, destinations &amp; guides…</span>
        </button>
        <p className="flex items-start gap-2 rounded-2xl bg-primary/[0.06] px-3.5 py-3 text-[13px] leading-relaxed text-muted-foreground">
          <HeartHandshake className="mt-0.5 size-4 shrink-0 text-primary" />
          <span>
            <span className="font-medium text-foreground">Not sure where to start?</span>{" "}
            Tap <span className="font-medium text-foreground">Safaris</span> to browse everything,
            or use <span className="font-medium text-foreground">Plan My Safari</span> below and we&apos;ll recommend one.
          </span>
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto p-4 space-y-1">
        {SITE_NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href
          const hasChildren = item.children && item.children.length > 0
          const isExpanded = expandedItems.includes(item.href)

          return (
            <div key={item.href}>
              {hasChildren ? (
                <>
                  {/* Label navigates; chevron expands. Big 52px+ tap targets. */}
                  <div
                    className={cn(
                      "flex items-stretch rounded-2xl transition-colors",
                      isActive ? "bg-primary/10" : "hover:bg-muted"
                    )}
                  >
                    <Link
                      href={item.href}
                      prefetch={false}
                      onClick={() => {
                        onNavClick(item.href)
                        onClose()
                      }}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "flex min-h-[52px] flex-1 items-center px-4 text-[15px] font-medium",
                        isActive ? "text-primary" : "text-foreground"
                      )}
                    >
                      {item.label}
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleExpanded(item.href)}
                      aria-expanded={isExpanded}
                      aria-label={isExpanded ? `Hide ${item.label} options` : `Show ${item.label} options`}
                      className="flex min-h-[52px] w-12 cursor-pointer items-center justify-center text-muted-foreground"
                    >
                      <ChevronDown
                        className={cn(
                          "w-5 h-5 transition-transform duration-200",
                          isExpanded && "rotate-180"
                        )}
                      />
                    </button>
                  </div>
                  {isExpanded && (
                    <div className="dropdown-in overflow-hidden">
                      <div className="mt-2 space-y-4 px-1 pb-2">
                        {item.groups
                          ? item.groups.map((group) => (
                              <div key={group.label}>
                                <p className="px-2 text-sm font-semibold text-foreground">{group.label}</p>
                                {group.helper ? (
                                  <p className="px-2 pb-1.5 pt-0.5 text-xs leading-relaxed text-muted-foreground">{group.helper}</p>
                                ) : null}
                                <div className="space-y-1.5">
                                  {group.children.map((child) => (
                                    <Link
                                      key={`${child.href}-${child.label}`}
                                      href={child.href}
                                      prefetch={false}
                                      onClick={() => {
                                        onNavClick(child.href)
                                        onClose()
                                      }}
                                      className={cn(
                                        "flex min-h-[52px] items-center justify-between gap-3 rounded-2xl border px-4 py-3 transition-colors",
                                        isNavLinkActive(child.href)
                                          ? "border-primary/30 bg-primary/10 text-primary"
                                          : "border-border bg-card text-foreground hover:border-primary/30 hover:bg-primary/[0.04]"
                                      )}
                                    >
                                      <span>
                                        <span className="block text-sm font-medium leading-snug">{child.label}</span>
                                        {child.description ? (
                                          <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                                            {child.description}
                                          </span>
                                        ) : null}
                                      </span>
                                      <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
                                    </Link>
                                  ))}
                                </div>
                              </div>
                            ))
                          : item.children!.map((child) => (
                              <Link
                                key={`${child.href}-${child.label}`}
                                href={child.href}
                                prefetch={false}
                                onClick={() => {
                                  onNavClick(child.href)
                                  onClose()
                                }}
                                className={cn(
                                  "flex min-h-[52px] items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm transition-colors",
                                  pathname === child.href.split("?")[0]
                                    ? "border-primary/30 bg-primary/10 font-medium text-primary"
                                    : "border-border bg-card text-foreground/75 hover:border-primary/30 hover:text-foreground"
                                )}
                              >
                                <span>
                                  <span className="block font-medium leading-snug">{child.label}</span>
                                  {"description" in child && child.description ? (
                                    <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                                      {child.description}
                                    </span>
                                  ) : null}
                                </span>
                                <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
                              </Link>
                            ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <Link
                  href={item.href}
                  prefetch={false}
                  onClick={() => {
                    onNavClick(item.href)
                    onClose()
                  }}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex min-h-[52px] items-center rounded-2xl px-4 text-[15px] font-medium transition-all duration-150",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-foreground/75 hover:bg-muted hover:text-foreground"
                  )}
                >
                  {item.label}
                </Link>
              )}
            </div>
          )
        })}
      </nav>

      <div className="border-t border-border p-4 space-y-3">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-[#25D366] text-white font-medium sm:hover:scale-[1.02] transition-all duration-300"
        >
          <MessageCircle className="w-4 h-4 shrink-0" />
          WhatsApp a Safari Expert
        </a>
        <Link
          href={PLAN_SAFARI_ROUTE}
          onClick={onClose}
          className="flex items-center justify-center w-full py-3 rounded-xl gradient-primary text-white font-medium shadow-premium sm:hover:scale-[1.02] transition-all duration-300"
        >
          Plan My Safari
        </Link>
        <a
          href={`tel:${COMPANY.phone}`}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-foreground/75 hover:bg-muted hover:text-foreground transition-colors"
        >
          <Phone className="w-4 h-4 text-primary shrink-0" />
          <span className="whitespace-nowrap">{COMPANY.phone}</span>
        </a>
      </div>
    </div>
  )
}

function FestiveHat({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 48" aria-hidden="true" className={className} fill="none">
      <path
        d="M12 33C15 20 26 11 39 10c8-.6 15 2.4 19 8-7-1.6-12 .2-15 5-3-1.6-6-1.4-8 .6-5-2-10 .6-12 9.4Z"
        fill="#B3261E"
        stroke="#7F1D1A"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <rect x="6" y="31" width="48" height="10" rx="5" fill="#FFF7F2" />
      <circle cx="58" cy="18" r="6" fill="#FFF7F2" />
    </svg>
  )
}
