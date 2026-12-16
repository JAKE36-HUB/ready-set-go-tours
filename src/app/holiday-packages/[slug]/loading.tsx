export default function HolidayPackageDetailLoading() {
  return (
    <div className="min-h-screen" role="status" aria-live="polite" aria-label="Loading safari details">
      <span className="sr-only">Loading safari package details...</span>

      {/* Hero skeleton */}
      <div className="relative flex h-[62vh] min-h-[460px] items-end overflow-hidden bg-[#06101C]">
        <div className="absolute inset-0 animate-pulse bg-gradient-to-b from-muted via-[#132B44] to-black/70" />
        <div className="relative z-10 mx-auto w-full max-w-7xl space-y-4 px-6 pb-10 md:pb-12">
          <div className="h-4 w-36 animate-pulse rounded-full bg-white/15" />
          <div className="flex gap-2">
            <div className="h-6 w-24 animate-pulse rounded-full bg-white/15" />
            <div className="h-6 w-20 animate-pulse rounded-full bg-white/15" />
            <div className="h-6 w-20 animate-pulse rounded-full bg-white/15" />
          </div>
          <div className="h-12 w-full max-w-2xl animate-pulse rounded-2xl bg-white/15" />
          <div className="h-4 w-full max-w-xl animate-pulse rounded-full bg-white/10" />
          <div className="flex gap-3 pt-1">
            <div className="h-12 w-40 animate-pulse rounded-full bg-white/15" />
            <div className="h-12 w-36 animate-pulse rounded-full bg-white/10" />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Overview cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-border bg-card p-5">
              <div className="h-4 w-24 animate-pulse rounded-full bg-muted" />
              <div className="mt-3 h-3 w-full animate-pulse rounded-full bg-muted/70" />
              <div className="mt-2 h-3 w-2/3 animate-pulse rounded-full bg-muted/70" />
            </div>
          ))}
        </div>

        {/* Content */}
        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_380px]">
          <div className="space-y-4">
            <div className="h-8 w-56 animate-pulse rounded-xl bg-muted" />
            <div className="grid gap-3 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-16 animate-pulse rounded-2xl bg-muted/70" />
              ))}
            </div>
            <div className="mt-8 h-8 w-48 animate-pulse rounded-xl bg-muted" />
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-20 animate-pulse rounded-2xl bg-muted/60" />
            ))}
          </div>
          <div className="space-y-4">
            <div className="h-44 animate-pulse rounded-2xl bg-muted/70" />
            <div className="h-64 animate-pulse rounded-2xl bg-muted/60" />
          </div>
        </div>
      </div>
    </div>
  );
}
