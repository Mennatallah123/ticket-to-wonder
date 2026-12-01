import Anthropic from "@anthropic-ai/sdk";
import type { Prompt, RawResult, Source } from "./types";

export async function generateWithClaude(
  prompt: Prompt,
  domains: string[],
): Promise<RawResult> {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const useSearch = process.env.USE_WEB_SEARCH !== "false";

  const res = await client.messages.create({
    model: process.env.ANTHROPIC_MODEL || "claude-haiku-5-5",
    max_tokens: 4000,
    system: prompt.system,
    messages: [{ role: "user", content: prompt.user }],
    ...(useSearch
      ? {
          tools: [
            {
              type: "web_search_20250305",
              name: "web_search",
              max_uses: 3,
              allowed_domains: domains,
            },
          ],
        }
      : {}),
  } as Anthropic.MessageCreateParamsNonStreaming);

  let text = "";
  const sources: Source[] = [];
  // Links come from the search tool's own results, never from model-written URLs.
  for (const block of res.content as any[]) {
    if (block.type === "text") text += block.text;
    if (
      block.type === "web_search_tool_result" &&
      Array.isArray(block.content)
    ) {
      for (const r of block.content) {
        if (r.url && !sources.some((s) => s.url === r.url))
          sources.push({ title: r.title ?? r.url, url: r.url });
      }
    }
  }
  return { text, sources: sources.slice(0, 5) };
}
