import { requireUser } from "@/lib/api-auth"
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabase-admin"
import {
  classifyPage,
  isInterestKind,
  type InterestItem,
  type InterestKind,
  type InterestKindTotal,
  type VisitorRow,
  type VisitorStats,
  type VisitorsResponse,
} from "@/lib/visitor-insights"

export const dynamic = "force-dynamic"

const DAY_MS = 86_400_000
const RANGE_DAYS = [1, 7, 30] as const
type RangeDays = (typeof RANGE_DAYS)[number]

const PAGE_SIZE = 1000
// Safety cap so one very busy month cannot exhaust the serverless function.
const MAX_ROWS = 20_000
const RECENT_LIMIT = 200
// A tab left open overnight should not dominate averages. Time on a page is
// capped at 30 minutes per research view.
const MAX_VIEW_SECONDS = 30 * 60

const VISITOR_COLUMNS =
  "id, session_id, page, referrer, user_agent, ip, country, city, entered_at, last_active_at, duration_seconds"

function parseRange(value: string | null): RangeDays {
  const parsed = Number(value)
  return (RANGE_DAYS as readonly number[]).includes(parsed)
    ? (parsed as RangeDays)
    : 7
}

function timestamp(value: string | null | undefined): number {
  const parsed = Date.parse(value ?? "")
  return Number.isFinite(parsed) ? parsed : 0
}

/** Admin and auth pages are internal, not visitor demand. */
function isInternalPath(page: string | null | undefined): boolean {
  const path = (page || "").split("?")[0]
  return path.startsWith("/admin") || path.startsWith("/sign-in")
}

interface DatedVisitorRow extends VisitorRow {
  /** UTC calendar day the visit was recorded on. */
  viewDay: string
}

function viewSeconds(row: VisitorRow): number {
  return Math.min(Math.max(0, row.duration_seconds ?? 0), MAX_VIEW_SECONDS)
}

/**
 * Historical rows can contain several heartbeats for the same visitor and page
 * (an old `.single()` lookup bug caused one row per heartbeat). Collapse them
 * into one research view per visitor, page and UTC day, keeping the row with
 * the most time recorded. This cleans up old data without deleting anything.
 */
function dedupeByDay(rows: VisitorRow[]): DatedVisitorRow[] {
  const deduped = new Map<string, DatedVisitorRow>()

  for (const row of rows) {
    const entered = timestamp(row.entered_at)
    if (!entered) continue

    const viewDay = new Date(entered).toISOString().slice(0, 10)
    const key = `${row.session_id}|${row.page}|${viewDay}`
    const existing = deduped.get(key)

    if (
      !existing ||
      Math.max(0, row.duration_seconds ?? 0) >
        Math.max(0, existing.duration_seconds ?? 0)
    ) {
      deduped.set(key, { ...row, viewDay })
    }
  }

  return [...deduped.values()]
}

function stripViewDay(view: DatedVisitorRow): VisitorRow {
  return {
    id: view.id,
    session_id: view.session_id,
    page: view.page || "/",
    referrer: view.referrer || "",
    user_agent: view.user_agent || "",
    ip: view.ip || "",
    country: view.country || "",
    city: view.city || "",
    entered_at: view.entered_at,
    last_active_at: view.last_active_at,
    duration_seconds: viewSeconds(view),
  }
}

async function fetchVisitors(sinceIso: string): Promise<{
  rows: VisitorRow[]
  truncated: boolean
}> {
  const supabase = getSupabaseAdmin()
  const rows: VisitorRow[] = []
  let from = 0

  while (rows.length < MAX_ROWS) {
    const { data, error } = await supabase
      .from("visitors")
      .select(VISITOR_COLUMNS)
      .gte("entered_at", sinceIso)
      .order("id", { ascending: true })
      .range(from, from + PAGE_SIZE - 1)

    if (error) throw new Error(error.message)

    const batch = (data ?? []) as VisitorRow[]
    rows.push(...batch)

    if (batch.length < PAGE_SIZE) {
      return { rows, truncated: false }
    }

    from += PAGE_SIZE
  }

  return { rows: rows.slice(0, MAX_ROWS), truncated: true }
}

interface PackageRow {
  slug: string | null
  name?: string | null
  title?: string | null
}

/**
 * Use the real package/deal names instead of humanised slugs. Optional: when
 * Supabase cannot answer, the dashboard still works with slug-derived labels.
 */
async function loadLabels(): Promise<Map<string, string>> {
  const supabase = getSupabaseAdmin()
  const labels = new Map<string, string>()

  const [tours, honeymoons, deals] = await Promise.all([
    supabase.from("tour_packages").select("slug, name"),
    supabase.from("honeymoon_packages").select("slug, name"),
    supabase.from("deals").select("slug, title"),
  ])

  for (const row of (tours.data ?? []) as PackageRow[]) {
    if (row.slug && row.name) labels.set(`safari:${row.slug}`, row.name)
  }
  for (const row of (honeymoons.data ?? []) as PackageRow[]) {
    if (row.slug && row.name) labels.set(`honeymoon:${row.slug}`, row.name)
  }
  for (const row of (deals.data ?? []) as PackageRow[]) {
    if (row.slug && row.title) labels.set(`deal:${row.slug}`, row.title)
  }

  return labels
}

interface InterestAccumulator {
  page: ReturnType<typeof classifyPage>
  views: number
  sessions: Set<string>
  totalSeconds: number
  lastSeenMs: number
  views7: number
  viewsPrev7: number
}

function buildInterest(
  rows: DatedVisitorRow[],
  rangeStartMs: number,
  nowMs: number,
  labels: Map<string, string>
): InterestItem[] {
  const accumulators = new Map<string, InterestAccumulator>()
  const sevenDaysAgo = nowMs - 7 * DAY_MS
  const fourteenDaysAgo = nowMs - 14 * DAY_MS

  // Metrics for the selected range.
  for (const row of rows) {
    const entered = timestamp(row.entered_at)
    if (!entered || entered < rangeStartMs) continue

    const page = classifyPage(row.page)
    if (!isInterestKind(page.kind)) continue

    let entry = accumulators.get(page.key)
    if (!entry) {
      entry = {
        page,
        views: 0,
        sessions: new Set<string>(),
        totalSeconds: 0,
        lastSeenMs: 0,
        views7: 0,
        viewsPrev7: 0,
      }
      accumulators.set(page.key, entry)
    }

    entry.views += 1
    entry.sessions.add(row.session_id)
    entry.totalSeconds += viewSeconds(row)
    entry.lastSeenMs = Math.max(
      entry.lastSeenMs,
      timestamp(row.last_active_at) || entered
    )
  }

  // Seven-day trend uses the wider window fetched for the range, so the
  // comparison stays meaningful even when the selected range is 24 hours.
  for (const row of rows) {
    const entered = timestamp(row.entered_at)
    if (!entered || entered < fourteenDaysAgo) continue

    const entry = accumulators.get(classifyPage(row.page).key)
    if (!entry) continue

    if (entered >= sevenDaysAgo) entry.views7 += 1
    else entry.viewsPrev7 += 1
  }

  const items: InterestItem[] = []

  for (const [key, entry] of accumulators) {
    const trendPct =
      entry.viewsPrev7 > 0
        ? Math.round(((entry.views7 - entry.viewsPrev7) / entry.viewsPrev7) * 100)
        : null

    items.push({
      key,
      kind: entry.page.kind,
      label: labels.get(key) ?? entry.page.label,
      href: entry.page.href,
      views: entry.views,
      sessions: entry.sessions.size,
      totalSeconds: entry.totalSeconds,
      avgSeconds:
        entry.views > 0 ? Math.round(entry.totalSeconds / entry.views) : 0,
      lastSeen: new Date(entry.lastSeenMs || nowMs).toISOString(),
      views7: entry.views7,
      viewsPrev7: entry.viewsPrev7,
      trendPct,
    })
  }

  return items.sort(
    (a, b) => b.views - a.views || b.totalSeconds - a.totalSeconds
  )
}

function summarise(rows: DatedVisitorRow[], rangeStartMs: number): VisitorStats {
  const selected = rows.filter((row) => {
    const entered = timestamp(row.entered_at)
    return entered >= rangeStartMs
  })

  const sessions = new Set(selected.map((row) => row.session_id))
  const totalSeconds = selected.reduce(
    (sum, row) => sum + viewSeconds(row),
    0
  )

  let productViews = 0
  let interestSeconds = 0
  let distinctInterestPages = 0
  const interestSessions = new Set<string>()
  const pagesBySession = new Map<string, Set<string>>()

  for (const row of selected) {
    const page = classifyPage(row.page)
    if (!isInterestKind(page.kind)) continue

    productViews += 1
    interestSeconds += viewSeconds(row)
    interestSessions.add(row.session_id)

    const pages = pagesBySession.get(row.session_id) ?? new Set<string>()
    pages.add(page.key)
    pagesBySession.set(row.session_id, pages)
  }

  for (const pages of pagesBySession.values()) {
    distinctInterestPages += pages.size
  }

  return {
    sessions: sessions.size,
    views: selected.length,
    productViews,
    interestSessions: interestSessions.size,
    avgSessionSeconds:
      sessions.size > 0 ? Math.round(totalSeconds / sessions.size) : 0,
    avgInterestSeconds:
      productViews > 0 ? Math.round(interestSeconds / productViews) : 0,
    productPagesPerSession:
      pagesBySession.size > 0
        ? Math.round((distinctInterestPages / pagesBySession.size) * 10) / 10
        : 0,
  }
}

function kindTotals(items: InterestItem[]): InterestKindTotal[] {
  const totals = new Map<InterestKind, InterestKindTotal>()

  for (const item of items) {
    const existing = totals.get(item.kind)
    if (existing) {
      existing.views += item.views
      existing.sessions += item.sessions
    } else {
      totals.set(item.kind, {
        kind: item.kind,
        views: item.views,
        sessions: item.sessions,
      })
    }
  }

  return [...totals.values()].sort((a, b) => b.views - a.views)
}

function dailyViews(
  rows: DatedVisitorRow[],
  rangeStartMs: number,
  nowMs: number
): { date: string; views: number; sessions: number }[] {
  const buckets = new Map<string, { views: number; sessions: Set<string> }>()

  const start = new Date(rangeStartMs)
  start.setUTCHours(0, 0, 0, 0)
  for (let cursor = start.getTime(); cursor <= nowMs; cursor += DAY_MS) {
    buckets.set(new Date(cursor).toISOString().slice(0, 10), {
      views: 0,
      sessions: new Set<string>(),
    })
  }

  for (const row of rows) {
    if (timestamp(row.entered_at) < rangeStartMs) continue
    const bucket = buckets.get(row.viewDay)
    if (!bucket) continue
    bucket.views += 1
    bucket.sessions.add(row.session_id)
  }

  return [...buckets.entries()].map(([date, bucket]) => ({
    date,
    views: bucket.views,
    sessions: bucket.sessions.size,
  }))
}

export async function GET(request: NextRequest) {
  const user = await requireUser(request)
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const rangeDays = parseRange(request.nextUrl.searchParams.get("range"))
  const now = Date.now()
  const rangeStartMs = now - rangeDays * DAY_MS
  const fetchSince = now - Math.max(rangeDays, 14) * DAY_MS

  try {
    const { rows, truncated } = await fetchVisitors(
      new Date(fetchSince).toISOString()
    )
    const labels = await loadLabels()

    // Collapse historical heartbeat duplicates before any aggregation so a
    // single visitor studying one page in a day counts as one research view.
    // Internal admin/auth pages are excluded so the team's own browsing does
    // not inflate visitor demand.
    const views = dedupeByDay(rows.filter((row) => !isInternalPath(row.page)))

    const interest = buildInterest(views, rangeStartMs, now, labels)
    const stats = summarise(views, rangeStartMs)

    const recent = views
      .filter((row) => timestamp(row.entered_at) >= rangeStartMs)
      .sort((a, b) => timestamp(b.entered_at) - timestamp(a.entered_at))
      .slice(0, RECENT_LIMIT)
      .map(stripViewDay)

    const body: VisitorsResponse = {
      rangeDays,
      rangeStart: new Date(rangeStartMs).toISOString(),
      generatedAt: new Date(now).toISOString(),
      truncated,
      stats,
      interest,
      byKind: kindTotals(interest),
      daily: dailyViews(views, rangeStartMs, now),
      visitors: recent,
    }

    return NextResponse.json(body, {
      headers: { "Cache-Control": "private, no-store" },
    })
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Could not load visitors",
      },
      { status: 500 }
    )
  }
}
