"use client";
import type { User } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Ride } from "@/lib/badges";
import { getSupabase, supabaseConfigured } from "@/lib/supabase";

// Redirects to "/" when signed out (unless required=false).
export function useAuth(required = true) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabaseConfigured) {
      setLoading(false);
      return;
    }
    const sb = getSupabase();
    sb.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setLoading(false);
      if (required && !data.session) router.replace("/");
    });
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => {
      setUser(s?.user ?? null);
      if (required && !s) router.replace("/");
    });
    return () => sub.subscription.unsubscribe();
  }, [required, router]);

  return { user, loading };
}

export function useRides(enabled: boolean) {
  const [rides, setRides] = useState<Ride[] | null>(null);
  useEffect(() => {
    if (!enabled) return;
    getSupabase()
      .from("rides")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }) => setRides((data as Ride[]) ?? []));
  }, [enabled]);
  return rides;
}
