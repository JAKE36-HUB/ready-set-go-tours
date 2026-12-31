/**
 * Admin allowlist — only these emails may access /admin and /api/admin.
 * Configure via the ADMIN_EMAILS env var (comma-separated).
 *
 * Fails CLOSED: if ADMIN_EMAILS is missing or empty, nobody gets admin access.
 * Leaving this open previously meant that — with public Supabase sign-ups
 * enabled — anyone could create an account and read every lead, export and
 * chat transcript. Set ADMIN_EMAILS in Vercel before signing in.
 */
export function adminEmails(): string[] {
  return (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
}

export function isAdminAllowlistConfigured(): boolean {
  return adminEmails().length > 0
}

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false
  const list = adminEmails()
  if (list.length === 0) return false
  return list.includes(email.trim().toLowerCase())
}
