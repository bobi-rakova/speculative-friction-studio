"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/supabase";

/** "Sign in", or the account's name once someone is signed in with an email. */
export function AccountLink({ className }: { className: string }) {
  const auth = useAuth();
  const path = usePathname();
  if (!auth.ready) return null;
  if (auth.member) {
    return <Link href="/account/" className={className}>{auth.name ?? "Account"}</Link>;
  }
  if (path.startsWith("/signin")) return null;
  return <Link href={`/signin/?next=${encodeURIComponent(path)}`} className={className}>Sign in</Link>;
}
