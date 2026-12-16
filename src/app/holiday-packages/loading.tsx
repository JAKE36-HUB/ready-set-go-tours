export default function HolidayPackagesLoading() {
  return (
    <div className="min-h-screen" role="status" aria-live="polite" aria-label="Loading safari packages">
      <span className="sr-only">Loading safari packages and filters...</span>

      {/* Hero skeleton */}
      <div className="relative flex h-[50vh] min-h-[400px] items-center justify-center overflow-hidden bg-[#06101C]">
        <div className="absolute inset-0 animate-pulse bg-gradient-to-b from-[#0B1D30] via-[#102A45] to-[#06101C]" />
        <div className="relative z-10 mx-auto w-full max-w-4xl space-y-4 px-6 text-center">
          <div className="mx-auto h-3 w-32 rounded-full bg-white/10" />
          <div className="mx-auto h-12 w-3/4 rounded-2xl bg-white/10" />
          <div className="mx-auto h-4 w-2/3 rounded-full bg-white/10" />
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        {/* Intro / filter skeleton */}
        <div className="mb-10 rounded-[1.75rem] border border-primary/10 bg-primary/[0.04] p-5 sm:p-6">
          <div className="h-3 w-28 animate-pulse rounded-full bg-primary/15" />
          <div className="mt-3 h-8 w-full max-w-md animate-pulse rounded-xl bg-primary/10" />
          <div className="mt-3 h-4 w-full max-w-2xl animate-pulse rounded-full bg-muted" />
        </div>

        <div className="mb-8 space-y-5">
          <div className="h-12 w-full max-w-2xl animate-pulse rounded-2xl bg-muted" />
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-[86px] animate-pulse rounded-2xl border border-border bg-muted/70" />
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-10 w-32 animate-pulse rounded-full bg-muted" />
            ))}
          </div>
          <div className="h-12 animate-pulse rounded-2xl bg-muted/70" />
        </div>

        {/* Package card skeleton */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-[1.75rem] border border-border/80 bg-card shadow-card">
              <div className="aspect-[16/10] animate-pulse bg-muted" />
              <div className="space-y-3 p-5 sm:p-6">
                <div className="h-3 w-32 animate-pulse rounded-full bg-accent/20" />
                <div className="h-6 w-4/5 animate-pulse rounded-lg bg-muted" />
                <div className="flex gap-2">
                  <div className="h-7 w-24 animate-pulse rounded-2xl bg-muted" />
                  <div className="h-7 w-28 animate-pulse rounded-2xl bg-muted" />
                  <div className="h-7 w-20 animate-pulse rounded-2xl bg-muted" />
                </div>
                <div className="h-4 w-full animate-pulse rounded-full bg-muted" />
                <div className="h-4 w-2/3 animate-pulse rounded-full bg-muted" />
                <div className="h-[104px] animate-pulse rounded-2xl bg-muted/70" />
                <div className="flex gap-3 pt-2">
                  <div className="h-11 flex-1 animate-pulse rounded-full bg-muted" />
                  <div className="h-11 w-14 animate-pulse rounded-full bg-muted" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
