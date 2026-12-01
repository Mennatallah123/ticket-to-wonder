import { createClient } from "@supabase/supabase-js";
import type { SessionContent } from "./ai/types";

// Supabase table when the service key is set; otherwise a per-process Map.
const memory = new Map<string, SessionContent>();

function admin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && key
    ? createClient(url, key, { auth: { persistSession: false } })
    : null;
}

export const cacheKey = (topicId: string, subtopic: string) =>
  `${topicId}:${subtopic.toLowerCase().replace(/\s+/g, " ").trim()}`;

export async function getCached(key: string): Promise<SessionContent | null> {
  const db = admin();
  if (!db) return memory.get(key) ?? null;
  const { data } = await db
    .from("content_cache")
    .select("content")
    .eq("key", key)
    .maybeSingle();
  return (data?.content as SessionContent) ?? null;
}

export async function setCached(key: string, content: SessionContent) {
  const db = admin();
  if (!db) {
    memory.set(key, content);
    return;
  }
  await db.from("content_cache").upsert({ key, content });
}
