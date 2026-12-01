import { getTopic, type Topic } from "../topics";
import { allowedDomains, fallbackSources } from "../sources";
import { generateWithClaude } from "./anthropic";
import { generateWithGemini } from "./gemini";
import { generateMock } from "./mock";
import { extractJson } from "./json";
import { buildPrompt } from "./prompt";
import { SessionSchema, type RawResult, type SessionContent } from "./types";

export class UnsuitableError extends Error {}

function provider() {
  const p = (process.env.AI_PROVIDER || "mock").toLowerCase();
  if (p === "anthropic" && process.env.ANTHROPIC_API_KEY) return "anthropic";
  if (p === "gemini" && process.env.GEMINI_API_KEY) return "gemini";
  return "mock";
}

async function call(
  p: string,
  topic: Topic,
  subtopic: string,
): Promise<RawResult> {
  const prompt = buildPrompt(topic, subtopic);
  if (p === "anthropic")
    return generateWithClaude(prompt, allowedDomains(topic.id));
  if (p === "gemini") return generateWithGemini(prompt);
  return generateMock(topic, subtopic);
}

// Swap providers by changing AI_PROVIDER only. Everything after the raw call
// (JSON extraction, validation, sources) is provider-independent.
export async function generateSession(
  topicId: string,
  subtopic: string,
): Promise<SessionContent> {
  const topic = getTopic(topicId);
  if (!topic) throw new Error("Unknown topic");
  const p = provider();

  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const raw = await call(p, topic, subtopic);
      const json = extractJson(raw.text) as { error?: string };
      if (json?.error === "unsuitable") throw new UnsuitableError();
      const parsed = SessionSchema.parse(json);
      const sources = raw.sources.length
        ? raw.sources
        : fallbackSources(topic.id, subtopic);
      return { ...parsed, sources, provider: p };
    } catch (e) {
      if (e instanceof UnsuitableError) throw e;
      lastError = e;
    }
  }
  throw lastError;
}
