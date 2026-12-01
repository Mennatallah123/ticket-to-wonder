import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { generateSession, UnsuitableError } from "@/lib/ai";
import { cacheKey, getCached, setCached } from "@/lib/cache";
import { allowGeneration } from "@/lib/ratelimit";
import { getTopic } from "@/lib/topics";

export const maxDuration = 60;

const fail = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

export async function POST(req: Request) {
  // 1. Only signed-in users may generate (protects API budget).
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return fail("Please sign in.", 401);
  const sb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
  const { data } = await sb.auth.getUser(token);
  if (!data.user) return fail("Please sign in.", 401);

  // 2. Validate input.
  const body = await req.json().catch(() => null);
  const topic = getTopic(body?.topicId);
  const subtopic = String(body?.subtopic ?? "")
    .replace(/[\u0000-\u001f]/g, " ")
    .trim()
    .slice(0, 80);
  if (!topic || !subtopic) return fail("Pick a topic and a subtopic.", 400);

  // 3. Cache first: repeat subtopics cost nothing.
  const key = cacheKey(topic.id, subtopic);
  const cached = await getCached(key);
  if (cached) return NextResponse.json({ content: cached, cached: true });

  // 4. Rate-limit only real generations.
  if (!allowGeneration(data.user.id))
    return fail("You’ve reached the hourly limit. Try again later.", 429);

  try {
    const content = await generateSession(topic.id, subtopic);
    await setCached(key, content);
    return NextResponse.json({ content, cached: false });
  } catch (e) {
    if (e instanceof UnsuitableError)
      return fail(
        "That subtopic can’t be turned into a session. Try another.",
        422,
      );
    console.error("generation failed", e);
    return fail("The ticket machine jammed. Please try again.", 502);
  }
}
