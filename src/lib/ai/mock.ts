import type { Topic } from "../topics";
import type { RawResult } from "./types";

// No API key needed. Clearly labelled placeholder content so the whole app
// can be demoed and developed offline.
export function generateMock(topic: Topic, subtopic: string): RawResult {
  const others = ["Poetry", "Astronomy", "Philosophy", "Mathematics"].filter(
    (n) => n !== topic.short,
  );
  const opts = [topic.name, ...others.slice(0, 3)];
  const body = {
    kind: "concept",
    summary: `This is placeholder text for “${subtopic}” in ${topic.name}. Set AI_PROVIDER to anthropic or gemini in .env.local and a real, sourced summary will appear here instead. The rest of the session works the same either way, so you can test the full flow.`,
    sections: [
      {
        title: "How it works",
        body: "Mock mode returns fixed text for building and showing a demo without spending any API credit.",
      },
      {
        title: "Going live",
        body: "Add an API key, pick a provider, and every new subtopic is generated once and cached for everyone.",
      },
    ],
    quiz: [0, 1, 2].map((i) => ({
      question:
        i === 0
          ? "Which topic is this session in?"
          : i === 1
            ? "What does mock mode avoid?"
            : "Which school does Harry Potter go to?",
      options:
        i === 0
          ? opts
          : i === 1
            ? [
                "Spending API credit",
                "Loading pages",
                "Signing in",
                "Taking quizzes",
              ]
            : ["Hogwarts", "Nowhere", "Camp Half-Blood", "Beauxbatons"],
      answerIndex: 0,
      explanation: "This is placeholder quiz content.",
    })),
    reflection: `What did you learn about “${subtopic}”?`,
  };
  return { text: JSON.stringify(body), sources: [] };
}
