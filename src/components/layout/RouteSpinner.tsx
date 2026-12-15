interface RouteSpinnerProps {
  label?: string;
  tone?: "light" | "dark";
}

export function RouteSpinner({
  label = "Loading your adventure...",
  tone = "light",
}: RouteSpinnerProps) {
  const track =
    tone === "dark" ? "border-white/15" : "border-sky-100 dark:border-sky-900";
  const text =
    tone === "dark"
      ? "text-white/70"
      : "text-slate-500 dark:text-slate-400";

  return (
    <div
      className="flex min-h-[65vh] flex-col items-center justify-center gap-4"
      role="status"
      aria-live="polite"
    >
      <div className="relative h-14 w-14" aria-hidden="true">
        <div className={`absolute inset-0 rounded-full border-4 ${track}`} />
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-[#F8D79A] animate-spin" />
      </div>
      <p className={`text-sm font-medium animate-pulse ${text}`}>{label}</p>
      <span className="sr-only">Please wait while the page loads.</span>
    </div>
  );
}
