// Simple in-memory limiter: fine for one server. On serverless, we should use a shared
// store (e.g. Upstash Redis) so the count survives across instances.
const hits = new Map<string, number[]>();

export function allowGeneration(userId: string) {
  const limit = Number(process.env.GENERATIONS_PER_HOUR ?? 15);
  const now = Date.now();
  const recent = (hits.get(userId) ?? []).filter((t) => now - t < 3_600_000);
  if (recent.length >= limit) {
    hits.set(userId, recent);
    return false;
  }
  hits.set(userId, [...recent, now]);
  return true;
}
