"use client"

import { useState, useEffect, useRef } from "react"
import dynamic from "next/dynamic"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Compass, Menu, Search, Phone, Moon, Sun, ChevronDown, X, MessageCircle } from "lucide-react"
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
          <Link prefetch={false} href="/" className="relative flex items-center gap-2.5 group shrink-0">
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
                      <button
                        onClick={() => openDropdown(item.href)}
                        aria-expanded={activeDropdown === item.href}
                        aria-haspopup="true"
                        className={cn(
                          "nav-underline flex cursor-pointer items-center gap-1 rounded-full px-3.5 py-2 text-[13px] font-medium transition-all duration-200",
                          isActive
                            ? transparent
                              ? "bg-white text-primary"
                              : "bg-primary text-primary-foreground"
                            : transparent
                              ? "text-white/80 hover:bg-white/10 hover:text-white"
                              : "text-foreground/70 hover:bg-primary/10 hover:text-foreground"
                        )}
                      >
                        {item.label}
                        <ChevronDown
                          className={cn(
                            "w-3.5 h-3.5 transition-transform duration-200",
                            activeDropdown === item.href && "rotate-180"
                          )}
                        />
                      </button>
                      {activeDropdown === item.href && (
                        item.groups ? (
                          <div className="dropdown-in absolute top-full left-0 pt-2">
                            <div className="w-[680px] max-w-[calc(100vw-2rem)] rounded-2xl border border-border bg-card p-4 shadow-card">
                              <div className="grid grid-cols-3 gap-5">
                                {item.groups.map((group) => (
                                  <div key={group.label}>
                                    <Link prefetch={false}
                                      href={group.href}
                                      onClick={() => handleNavClick(group.href)}
                                      className={cn(
                                        "mb-2 block rounded-lg px-2 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors",
                                        isNavLinkActive(group.href)
                                          ? "bg-accent/15 text-accent"
                                          : "text-accent hover:bg-accent/10"
                                      )}
                                    >
                                      {group.label}
                                    </Link>
                                    <div className="space-y-0.5">
                                      {group.children.map((child) => (
                                        <Link prefetch={false}
                                          key={child.href}
                                          href={child.href}
                                          onClick={() => handleNavClick(child.href)}
                                          className={cn(
                                            "block rounded-lg px-2.5 py-2.5 text-sm font-medium transition-all duration-150",
                                            isNavLinkActive(child.href)
                                              ? "bg-primary/10 text-primary"
                                              : "text-foreground/75 hover:bg-muted hover:text-foreground"
                                          )}
                                        >
                                          {child.label}
                                        </Link>
                                      ))}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="dropdown-in absolute top-full left-0 pt-2">
                            <div className="w-60 rounded-2xl border border-border bg-card shadow-card overflow-hidden">
                              <div className="p-1.5">
                                {item.children!.map((child) => {
                                  const isChildActive = pathname === child.href
                                  return (
                                    <Link prefetch={false}
                                      key={child.href}
                                      href={child.href}
                                      className={cn(
                                        "flex items-center rounded-xl px-3 py-3 text-sm font-medium transition-all duration-150",
                                        isChildActive
                                          ? "bg-primary/10 text-primary"
                                          : "text-foreground/75 hover:bg-muted hover:text-foreground"
                                      )}
                                    >
                                      {child.label}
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
                    <Link prefetch={false}
                      href={item.href}
                      className={cn(
                        "nav-underline rounded-full px-3.5 py-2 text-[13px] font-medium transition-all duration-200",
                        isActive
                          ? transparent
                            ? "bg-white text-primary"
                            : "bg-primary text-primary-foreground"
                          : transparent
                            ? "text-white/80 hover:bg-white/10 hover:text-white"
                            : "text-foreground/70 hover:bg-primary/10 hover:text-foreground"
                      )}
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

            <Link prefetch={false} href={PLAN_SAFARI_ROUTE}>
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
  const [expandedItems, setExpandedItems] = useState<string[]>([])
  const pathname = usePathname()

  const toggleExpanded = (href: string) => {
    setExpandedItems((prev) =>
      prev.includes(href) ? prev.filter((h) => h !== href) : [...prev, href]
    )
  }

  const whatsappUrl = whatsappLink()

  return (
    <div className="flex flex-col h-full bg-background">
      <div className="flex items-center justify-between p-4 border-b border-border">
        <Link prefetch={false} href="/" className="flex items-center gap-2.5" onClick={onClose}>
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

      <div className="px-4 pt-4">
        <button
          type="button"
          onClick={onSearch}
          className="flex w-full items-center gap-3 rounded-xl border border-border bg-muted/50 px-3.5 py-3 text-left text-sm text-muted-foreground transition-colors hover:border-primary/30 hover:bg-muted hover:text-foreground"
        >
          <Search className="size-4 shrink-0" />
          <span className="flex-1">Search safaris, destinations, guides…</span>
          <kbd className="hidden rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[10px] sm:inline-block">
            Ctrl K
          </kbd>
        </button>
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
                  <button
                    onClick={() => toggleExpanded(item.href)}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-3 text-sm font-medium transition-all duration-150",
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-foreground/75 hover:bg-muted hover:text-foreground"
                    )}
                  >
                    {item.label}
                    <ChevronDown
                      className={cn(
                        "w-4 h-4 transition-transform duration-200",
                        isExpanded && "rotate-180"
                      )}
                    />
                  </button>
                  {isExpanded && (
                    <div className="dropdown-in overflow-hidden">
                      <div className="ml-3 mt-1 space-y-3 border-l-2 border-primary/20 pl-3">
                        {item.groups
                          ? item.groups.map((group) => (
                              <div key={group.label}>
                                <Link prefetch={false}
                                  href={group.href}
                                  onClick={() => {
                                    onNavClick(group.href)
                                    onClose()
                                  }}
                                  className={cn(
                                    "mb-1 block rounded-lg px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors",
                                    isNavLinkActive(group.href)
                                      ? "bg-accent/15 text-accent"
                                      : "text-accent"
                                  )}
                                >
                                  {group.label}
                                </Link>
                                <div className="space-y-0.5">
                                  {group.children.map((child) => (
                                    <Link prefetch={false}
                                      key={child.href}
                                      href={child.href}
                                      onClick={() => {
                                        onNavClick(child.href)
                                        onClose()
                                      }}
                                      className={cn(
                                        "block rounded-xl px-3 py-2 text-sm transition-all duration-150",
                                        isNavLinkActive(child.href)
                                          ? "bg-primary/10 font-medium text-primary"
                                          : "text-foreground/65 hover:bg-muted hover:text-foreground"
                                      )}
                                    >
                                      {child.label}
                                    </Link>
                                  ))}
                                </div>
                              </div>
                            ))
                          : item.children!.map((child) => (
                              <Link prefetch={false}
                                key={child.href}
                                href={child.href}
                                onClick={onClose}
                                className={cn(
                                  "block rounded-xl px-3 py-2.5 text-sm transition-all duration-150",
                                  pathname === child.href
                                    ? "bg-primary/10 font-medium text-primary"
                                    : "text-foreground/65 hover:bg-muted hover:text-foreground"
                                )}
                              >
                                {child.label}
                              </Link>
                            ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <Link prefetch={false}
                  href={item.href}
                  onClick={onClose}
                  className={cn(
                    "flex items-center rounded-xl px-3 py-3 text-sm font-medium transition-all duration-150",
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
        <Link prefetch={false}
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
