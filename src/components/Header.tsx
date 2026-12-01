"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getSupabase, supabaseConfigured } from "@/lib/supabase";

export default function Header() {
  const [initial, setInitial] = useState<string | null>(null);

  useEffect(() => {
    if (!supabaseConfigured) return;
    const sb = getSupabase();
    const set = (name?: string, email?: string) =>
      setInitial(((name || email || "?")[0] ?? "?").toUpperCase());
    sb.auth.getSession().then(({ data }) => {
      const u = data.session?.user;
      setInitial(
        u
          ? ((u.user_metadata?.name || u.email || "?")[0] ?? "?").toUpperCase()
          : null,
      );
    });
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => {
      s?.user
        ? set(s.user.user_metadata?.name, s.user.email)
        : setInitial(null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  return (
    <header>
      <Link href={initial ? "/home" : "/"} className="brand">
        🎟️ Ticket to Wonder
      </Link>
      {initial && (
        <nav style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Link href="/home" style={{ fontWeight: 700, color: "var(--ink)" }}>
            Home
          </Link>
          <Link href="/profile" className="icon" aria-label="Profile">
            {initial}
          </Link>
        </nav>
      )}
    </header>
  );
}
