import type { Metadata } from "next";
import { SupabaseProvider } from "@/lib/supabase-auth";
import { getServerUser } from "@/lib/server-user";
import AdminShell from "./AdminShell";

export const metadata: Metadata = {
  title: "Admin Panel | Ready Set Go Tours",
  description: "Secure admin panel for Ready Set Go Tours & Travel.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // The middleware guarantees an authenticated user for /admin*. Reading it
  // here means the shell renders signed in immediately instead of waiting for
  // the browser client and briefly redirecting to /sign-in.
  const user = await getServerUser();

  return (
    <SupabaseProvider initialUser={user}>
      <AdminShell>{children}</AdminShell>
    </SupabaseProvider>
  );
}
