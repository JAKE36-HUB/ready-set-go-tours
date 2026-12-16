"use client"

import { useEffect, useMemo, useState } from "react"
import { motion } from "framer-motion"
import {
  Activity,
  ArrowDownRight,
  ArrowUpDown,
  ArrowUpRight,
  BarChart3,
  Clock,
  ExternalLink,
  Eye,
  FileText,
  Heart,
  Layers,
  MapPin,
  Minus,
  Package,
  RefreshCw,
  Search,
  Sparkles,
  Tag,
  Users,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import {
  classifyPage,
  formatDuration,
  INTEREST_KIND_LABELS,
  type InterestItem,
  type InterestKind,
  type VisitorsResponse,
} from "@/lib/visitor-insights"

type RangeDays = 1 | 7 | 30
type InterestSort = "views" | "sessions" | "time" | "trend"
type VisitSort = "time" | "duration"

interface KindMeta {
  label: string
  badge: string
  bar: string
  icon: LucideIcon
}

const KIND_META: Record<InterestKind, KindMeta> = {
  safari: {
    label: "Safari",
    badge: "bg-sky-500/10 text-sky-700 ring-sky-500/20 dark:text-sky-300",
    bar: "bg-sky-500",
    icon: Package,
  },
  honeymoon: {
    label: "Honeymoon",
    badge: "bg-rose-500/10 text-rose-700 ring-rose-500/20 dark:text-rose-300",
    bar: "bg-rose-500",
    icon: Heart,
  },
  deal: {
    label: "Deal",
    badge: "bg-amber-500/10 text-amber-700 ring-amber-500/20 dark:text-amber-300",
    bar: "bg-amber-500",
    icon: Tag,
  },
  destination: {
    label: "Destination",
    badge:
      "bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-300",
    bar: "bg-emerald-500",
    icon: MapPin,
  },
  category: {
    label: "Category",
    badge:
      "bg-violet-500/10 text-violet-700 ring-violet-500/20 dark:text-violet-300",
    bar: "bg-violet-500",
    icon: Layers,
  },
  content: {
    label: "Content",
    badge:
      "bg-slate-500/10 text-slate-600 ring-slate-500/20 dark:text-slate-300",
    bar: "bg-slate-400",
    icon: FileText,
  },
  other: {
    label: "Other",
    badge:
      "bg-slate-500/10 text-slate-600 ring-slate-500/20 dark:text-slate-300",
    bar: "bg-slate-300",
    icon: Activity,
  },
}

const RANGE_OPTIONS: { value: RangeDays; label: string; long: string }[] = [
  { value: 1, label: "24h", long: "last 24 hours" },
  { value: 7, label: "7 days", long: "last 7 days" },
  { value: 30, label: "30 days", long: "last 30 days" },
]

const FILTERS: { value: InterestKind | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "safari", label: "Safaris" },
  { value: "honeymoon", label: "Honeymoons" },
  { value: "deal", label: "Deals" },
  { value: "destination", label: "Destinations" },
  { value: "category", label: "Categories" },
]

function formatNumber(value: number): string {
  return new Intl.NumberFormat().format(value)
}

function timeAgo(date: string): string {
  const seconds = Math.floor((Date.now() - Date.parse(date)) / 1000)
  if (!Number.isFinite(seconds) || seconds < 60) return "just now"
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

function formatDay(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  })
}

class VisitorRequestError extends Error {}

async function fetchVisitors(range: RangeDays): Promise<VisitorsResponse> {
  const res = await fetch(`/api/admin/visitors?range=${range}`, {
    cache: "no-store",
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new VisitorRequestError(
      (json as { error?: string }).error || "Could not load visitor insights"
    )
  }
  return json as VisitorsResponse
}

function KindIcon({
  kind,
  className,
}: {
  kind: InterestKind
  className?: string
}) {
  const Icon = KIND_META[kind].icon
  return <Icon className={className} />
}

function KpiCard({
  icon: Icon,
  label,
  value,
  hint,
  delay,
}: {
  icon: LucideIcon
  label: string
  value: string
  hint: string
  delay: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mb-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </div>
      <p className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
        {value}
      </p>
      <p className="mt-0.5 text-[11px] text-slate-400">{hint}</p>
    </motion.div>
  )
}

function TrendBadge({ item }: { item: InterestItem }) {
  const title = `${item.views7} views in the last 7 days vs ${item.viewsPrev7} in the previous 7 days`

  if (item.viewsPrev7 === 0 && item.views7 === 0) {
    return <span className="text-slate-400">—</span>
  }

  if (item.viewsPrev7 === 0) {
    return (
      <span
        title={title}
        className="inline-flex items-center gap-0.5 font-medium text-emerald-600 dark:text-emerald-400"
      >
        <Sparkles className="h-3 w-3" />
        New
      </span>
    )
  }

  const pct = item.trendPct ?? 0
  if (pct === 0) {
    return (
      <span
        title={title}
        className="inline-flex items-center gap-0.5 text-slate-400"
      >
        <Minus className="h-3 w-3" />
        0%
      </span>
    )
  }

  const up = pct > 0
  return (
    <span
      title={title}
      className={cn(
        "inline-flex items-center gap-0.5 font-medium",
        up
          ? "text-emerald-600 dark:text-emerald-400"
          : "text-rose-600 dark:text-rose-400"
      )}
    >
      {up ? (
        <ArrowUpRight className="h-3 w-3" />
      ) : (
        <ArrowDownRight className="h-3 w-3" />
      )}
      {up ? "+" : ""}
      {pct}%
    </span>
  )
}

export default function AdminVisitors() {
  const [range, setRange] = useState<RangeDays>(7)
  const [tab, setTab] = useState<"interest" | "visits">("interest")
  const [data, setData] = useState<VisitorsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState("")

  const [sort, setSort] = useState<InterestSort>("views")
  const [filter, setFilter] = useState<InterestKind | "all">("all")
  const [interestSearch, setInterestSearch] = useState("")

  const [visitSearch, setVisitSearch] = useState("")
  const [visitSort, setVisitSort] = useState<VisitSort>("time")
  const [visitDir, setVisitDir] = useState<"asc" | "desc">("desc")

  useEffect(() => {
    let active = true

    ;(async () => {
      // Loading/error resets happen in the async loader (and in the range
      // buttons below) rather than synchronously in the effect body.
      if (active) setError("")
      try {
        const next = await fetchVisitors(range)
        if (active) setData(next)
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Could not load visitor insights"
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    })()

    return () => {
      active = false
    }
  }, [range])

  async function refresh() {
    setRefreshing(true)
    setError("")
    try {
      setData(await fetchVisitors(range))
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load visitor insights"
      )
    } finally {
      setRefreshing(false)
    }
  }

  const rangeMeta = RANGE_OPTIONS.find((option) => option.value === range)!

  const stats = data?.stats
  const interest = data?.interest ?? []
  const byKind = data?.byKind ?? []
  const daily = data?.daily ?? []

  const interestViews = useMemo(
    () => byKind.reduce((sum, item) => sum + item.views, 0),
    [byKind]
  )

  const filteredInterest = useMemo(() => {
    const query = interestSearch.trim().toLowerCase()
    return interest
      .filter((item) => {
        if (filter !== "all" && item.kind !== filter) return false
        if (!query) return true
        return (
          item.label.toLowerCase().includes(query) ||
          item.key.toLowerCase().includes(query)
        )
      })
      .sort((a, b) => {
        if (sort === "time") return b.totalSeconds - a.totalSeconds
        if (sort === "sessions") return b.sessions - a.sessions
        if (sort === "trend") {
          return (
            (b.trendPct ?? -Infinity) - (a.trendPct ?? -Infinity) ||
            b.views - a.views
          )
        }
        return b.views - a.views
      })
  }, [interest, filter, interestSearch, sort])

  const visits = useMemo(() => {
    const query = visitSearch.trim().toLowerCase()
    return [...(data?.visitors ?? [])]
      .filter((visitor) => {
        if (!query) return true
        return (
          visitor.page.toLowerCase().includes(query) ||
          visitor.ip.includes(query) ||
          visitor.country.toLowerCase().includes(query) ||
          visitor.session_id.toLowerCase().includes(query)
        )
      })
      .sort((a, b) => {
        const delta =
          visitSort === "duration"
            ? a.duration_seconds - b.duration_seconds
            : Date.parse(a.entered_at) - Date.parse(b.entered_at)
        return visitDir === "asc" ? delta : -delta
      })
  }, [data, visitSearch, visitSort, visitDir])

  const dailyMax = Math.max(1, ...daily.map((point) => point.views))

  function toggleVisitSort(field: VisitSort) {
    if (visitSort === field) {
      setVisitDir((current) => (current === "desc" ? "asc" : "desc"))
      return
    }
    setVisitSort(field)
    setVisitDir("desc")
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6"
      >
        <div className="absolute inset-0">
          <div className="absolute right-[-10%] top-[-30%] h-[50%] w-[50%] rounded-full bg-purple-500/10 blur-3xl" />
          <div className="absolute bottom-[-20%] left-[-10%] h-[40%] w-[40%] rounded-full bg-violet-500/8 blur-3xl" />
        </div>

        <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-violet-400 shadow-lg shadow-purple-500/30">
              <BarChart3 className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">Visitor Insights</h1>
              <p className="text-sm text-slate-400">
                See which safaris, destinations and offers visitors actually
                research.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex rounded-lg bg-white/10 p-1">
              {RANGE_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    setLoading(true)
                    setError("")
                    setRange(option.value)
                  }}
                  className={cn(
                    "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                    range === option.value
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-white/70 hover:text-white"
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={refresh}
              disabled={refreshing}
              className="h-9 border-white/20 bg-white/10 text-xs text-white hover:bg-white/20 hover:text-white"
            >
              <RefreshCw
                className={cn("mr-1.5 h-3.5 w-3.5", refreshing && "animate-spin")}
              />
              Refresh
            </Button>
          </div>
        </div>
      </motion.div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {data?.truncated && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
          This range has a very high volume of visits, so the oldest page views
          were omitted from the totals.
        </div>
      )}

      <div className="flex items-center gap-1 border-b border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setTab("interest")}
          className={cn(
            "flex items-center gap-2 border-b-2 px-3 py-2 text-sm font-medium transition-colors",
            tab === "interest"
              ? "border-purple-500 text-purple-600 dark:text-purple-300"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          )}
        >
          <BarChart3 className="h-4 w-4" />
          Interest
          <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] tabular-nums text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            {interest.length}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setTab("visits")}
          className={cn(
            "flex items-center gap-2 border-b-2 px-3 py-2 text-sm font-medium transition-colors",
            tab === "visits"
              ? "border-purple-500 text-purple-600 dark:text-purple-300"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          )}
        >
          <Activity className="h-4 w-4" />
          Recent visits
          <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] tabular-nums text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            {data?.visitors.length ?? 0}
          </span>
        </button>
      </div>

      {loading || !data || !stats ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[...Array(4)].map((_, index) => (
              <div
                key={index}
                className="h-[104px] animate-pulse rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800"
              />
            ))}
          </div>
          <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800" />
        </div>
      ) : tab === "interest" ? (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <KpiCard
              icon={Users}
              label="Unique visitors"
              value={formatNumber(stats.sessions)}
              hint={rangeMeta.long}
              delay={0.05}
            />
            <KpiCard
              icon={Eye}
              label="Package & destination views"
              value={formatNumber(stats.productViews)}
              hint={`of ${formatNumber(stats.views)} total page views`}
              delay={0.1}
            />
            <KpiCard
              icon={Clock}
              label="Avg time on package pages"
              value={formatDuration(stats.avgInterestSeconds)}
              hint="per view, capped at 30m"
              delay={0.15}
            />
            <KpiCard
              icon={Layers}
              label="Pages per researcher"
              value={stats.productPagesPerSession.toFixed(1)}
              hint={`${formatNumber(stats.interestSessions)} researching visitors`}
              delay={0.2}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <h3 className="mb-1 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <Layers className="h-4 w-4 text-purple-500" />
                Interest mix
              </h3>
              <p className="mb-4 text-[11px] text-slate-500 dark:text-slate-400">
                What share of research views each type gets
              </p>

              {byKind.length === 0 || interestViews === 0 ? (
                <p className="py-6 text-center text-xs text-slate-400">
                  No package or destination views in this range yet.
                </p>
              ) : (
                <>
                  <div className="mb-4 flex h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    {byKind.map((item) => (
                      <div
                        key={item.kind}
                        className={KIND_META[item.kind].bar}
                        style={{ width: `${(item.views / interestViews) * 100}%` }}
                        title={`${KIND_META[item.kind].label}: ${item.views} views`}
                      />
                    ))}
                  </div>

                  <div className="space-y-2.5">
                    {byKind.map((item) => (
                      <div
                        key={item.kind}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                          <KindIcon
                            kind={item.kind}
                            className="h-3.5 w-3.5 text-slate-400"
                          />
                          {KIND_META[item.kind].label}
                        </span>
                        <span className="flex items-center gap-2">
                          <span className="text-slate-400">
                            {Math.round((item.views / interestViews) * 100)}%
                          </span>
                          <span className="font-medium tabular-nums text-slate-800 dark:text-slate-200">
                            {formatNumber(item.views)}
                          </span>
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-2"
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                    <Activity className="h-4 w-4 text-purple-500" />
                    Daily page views
                  </h3>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    All pages, {rangeMeta.long}
                  </p>
                </div>
                <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-medium tabular-nums text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  {formatNumber(stats.views)} views
                </span>
              </div>

              <div className="flex h-24 items-end gap-1">
                {daily.map((point) => (
                  <div
                    key={point.date}
                    className="flex h-full flex-1 items-end"
                    title={`${point.date}: ${point.views} views, ${point.sessions} visitors`}
                  >
                    <div
                      className="w-full rounded-t bg-gradient-to-t from-purple-500/50 to-violet-400 transition-all"
                      style={{
                        height: `${Math.max(4, (point.views / dailyMax) * 100)}%`,
                      }}
                    />
                  </div>
                ))}
              </div>

              <div className="mt-2 flex justify-between text-[10px] text-slate-400">
                <span>{daily[0] ? formatDay(daily[0].date) : "—"}</span>
                <span>
                  {daily.length > 1
                    ? formatDay(daily[daily.length - 1].date)
                    : ""}
                </span>
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                  <Sparkles className="h-4 w-4 text-purple-500" />
                  What visitors are researching
                </h3>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  Packages, deals, destinations and listing pages ranked by
                  research views
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <Input
                    value={interestSearch}
                    onChange={(event) => setInterestSearch(event.target.value)}
                    placeholder="Search interest..."
                    className="h-8 w-44 pl-8 text-xs"
                  />
                </div>
                <select
                  value={sort}
                  onChange={(event) =>
                    setSort(event.target.value as InterestSort)
                  }
                  className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-600 outline-none focus:border-purple-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                >
                  <option value="views">Most viewed</option>
                  <option value="sessions">Most visitors</option>
                  <option value="time">Longest time</option>
                  <option value="trend">Fastest growing</option>
                </select>
              </div>
            </div>

            <div className="mb-4 flex flex-wrap gap-1.5">
              {FILTERS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setFilter(option.value)}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                    filter === option.value
                      ? "border-purple-500 bg-purple-500/10 text-purple-700 dark:text-purple-300"
                      : "border-slate-200 text-slate-500 hover:border-slate-300 dark:border-slate-700 dark:text-slate-400 dark:hover:border-slate-600"
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>

            {filteredInterest.length === 0 ? (
              <div className="py-10 text-center text-slate-400">
                <BarChart3 className="mx-auto mb-3 h-8 w-8 opacity-50" />
                <p className="text-sm font-medium">No interest data yet</p>
                <p className="mt-1 text-xs">
                  As visitors browse packages and destination pages, the
                  ranking fills in here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-500 dark:border-slate-800">
                      <th className="w-8 pb-2 pl-1 pr-2 text-left font-medium">
                        #
                      </th>
                      <th className="pb-2 pr-3 text-left font-medium">
                        Page
                      </th>
                      <th className="pb-2 pr-3 text-left font-medium">Type</th>
                      <th className="pb-2 pr-3 text-right font-medium">Views</th>
                      <th className="pb-2 pr-3 text-right font-medium">
                        Visitors
                      </th>
                      <th className="pb-2 pr-3 text-right font-medium">
                        Avg time
                      </th>
                      <th className="pb-2 pr-1 text-right font-medium">
                        7-day trend
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredInterest.map((item, index) => {
                      const meta = KIND_META[item.kind]
                      const classified = classifyPage(item.href)

                      return (
                        <tr
                          key={item.key}
                          className="border-b border-slate-50 transition-colors last:border-0 hover:bg-slate-50 dark:border-slate-800/50 dark:hover:bg-slate-800/30"
                        >
                          <td className="py-3 pl-1 pr-2 tabular-nums text-slate-400">
                            {index + 1}
                          </td>
                          <td className="py-3 pr-3">
                            <div className="flex items-start gap-2">
                              <div
                                className={cn(
                                  "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ring-1",
                                  meta.badge
                                )}
                              >
                                <KindIcon
                                  kind={item.kind}
                                  className="h-3.5 w-3.5"
                                />
                              </div>
                              <div className="min-w-0">
                                {item.href ? (
                                  <a
                                    href={item.href}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="group inline-flex items-center gap-1 font-medium text-slate-800 hover:text-purple-600 dark:text-slate-100 dark:hover:text-purple-300"
                                  >
                                    <span className="truncate">
                                      {item.label}
                                    </span>
                                    <ExternalLink className="h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-60" />
                                  </a>
                                ) : (
                                  <span className="font-medium text-slate-800 dark:text-slate-100">
                                    {item.label}
                                  </span>
                                )}
                                <p className="mt-0.5 truncate text-[10px] text-slate-400">
                                  {classified.href ?? item.key} · last viewed{" "}
                                  {timeAgo(item.lastSeen)}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 pr-3">
                            <span
                              className={cn(
                                "inline-flex rounded-full px-1.5 py-0.5 text-[10px] font-semibold ring-1",
                                meta.badge
                              )}
                            >
                              {INTEREST_KIND_LABELS[item.kind]}
                            </span>
                          </td>
                          <td className="py-3 pr-3 text-right font-semibold tabular-nums text-slate-800 dark:text-slate-100">
                            {formatNumber(item.views)}
                          </td>
                          <td className="py-3 pr-3 text-right tabular-nums text-slate-500 dark:text-slate-400">
                            {formatNumber(item.sessions)}
                          </td>
                          <td className="py-3 pr-3 text-right tabular-nums text-slate-500 dark:text-slate-400">
                            {formatDuration(item.avgSeconds)}
                          </td>
                          <td className="py-3 pr-1 text-right">
                            <TrendBadge item={item} />
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        </>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <Activity className="h-4 w-4 text-purple-500" />
                Recent visits
              </h3>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                Latest {formatNumber(data.visitors.length)} page views,{" "}
                {rangeMeta.long}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <Input
                  value={visitSearch}
                  onChange={(event) => setVisitSearch(event.target.value)}
                  placeholder="Search visits..."
                  className="h-8 w-44 pl-8 text-xs"
                />
              </div>
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs"
                onClick={refresh}
                disabled={refreshing}
              >
                <RefreshCw
                  className={cn(
                    "mr-1 h-3 w-3",
                    refreshing && "animate-spin"
                  )}
                />
                Refresh
              </Button>
            </div>
          </div>

          {visits.length === 0 ? (
            <div className="py-10 text-center text-slate-400">
              <Users className="mx-auto mb-3 h-8 w-8 opacity-50" />
              <p className="text-sm font-medium">No visits recorded in this range</p>
              <p className="mt-1 text-xs">
                Visit data appears here once people browse the public site.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800">
                    <th className="pb-2 pr-2 text-left font-medium text-slate-500">
                      Page
                    </th>
                    <th className="pb-2 pr-2 text-left font-medium text-slate-500">
                      IP / Location
                    </th>
                    <th className="pb-2 pr-2 text-left font-medium text-slate-500">
                      Referrer
                    </th>
                    <th
                      className="cursor-pointer select-none pb-2 pr-2 text-right font-medium text-slate-500"
                      onClick={() => toggleVisitSort("duration")}
                    >
                      <span className="flex items-center justify-end gap-1">
                        <Clock className="h-3 w-3" />
                        Duration
                        <ArrowUpDown className="h-2.5 w-2.5" />
                      </span>
                    </th>
                    <th
                      className="cursor-pointer select-none pb-2 text-right font-medium text-slate-500"
                      onClick={() => toggleVisitSort("time")}
                    >
                      <span className="flex items-center justify-end gap-1">
                        Time
                        <ArrowUpDown className="h-2.5 w-2.5" />
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visits.map((visitor) => {
                    const classified = classifyPage(visitor.page)
                    const isInterest = classified.kind !== "content" && classified.kind !== "other"
                    const meta = KIND_META[classified.kind]

                    return (
                      <tr
                        key={visitor.id}
                        className="border-b border-slate-50 transition-colors hover:bg-slate-50 dark:border-slate-800/50 dark:hover:bg-slate-800/30"
                      >
                        <td className="py-2.5 pr-2">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-slate-800 dark:text-slate-200">
                              {isInterest ? classified.label : visitor.page || "/"}
                            </span>
                            {isInterest && (
                              <span
                                className={cn(
                                  "rounded-full px-1.5 py-0.5 text-[9px] font-semibold ring-1",
                                  meta.badge
                                )}
                              >
                                {INTEREST_KIND_LABELS[classified.kind]}
                              </span>
                            )}
                          </div>
                          {isInterest && (
                            <p className="mt-0.5 text-[10px] text-slate-400">
                              {visitor.page}
                            </p>
                          )}
                        </td>
                        <td className="py-2.5 pr-2">
                          <span className="text-slate-600 dark:text-slate-400">
                            {visitor.ip || "—"}
                          </span>
                          {(visitor.country || visitor.city) && (
                            <span className="ml-1 text-slate-400">
                              ({[visitor.city, visitor.country].filter(Boolean).join(", ")})
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 pr-2">
                          <span className="block max-w-[160px] truncate text-slate-400">
                            {visitor.referrer
                              ? (() => {
                                  try {
                                    return new URL(visitor.referrer).hostname
                                  } catch {
                                    return visitor.referrer
                                  }
                                })()
                              : "Direct"}
                          </span>
                        </td>
                        <td className="py-2.5 pr-2 text-right">
                          <span className="tabular-nums text-slate-600 dark:text-slate-400">
                            {formatDuration(visitor.duration_seconds)}
                          </span>
                        </td>
                        <td className="py-2.5 text-right">
                          <span className="tabular-nums text-slate-400">
                            {timeAgo(visitor.entered_at)}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      )}

      <p className="text-center text-[11px] text-slate-400">
        Visitor data is retained for 30 days. A research view counts once per
        visitor, page and UTC day, and time on a page is capped at 30 minutes so
        idle tabs don&apos;t skew the averages.
      </p>
    </div>
  )
}
