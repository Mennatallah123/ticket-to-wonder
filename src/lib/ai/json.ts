// Models don't always return clean JSON, so try progressively looser parsing:
// 1) as-is, 2) strip markdown fences, 3) outermost { ... } block.
export function extractJson(text: string): unknown {
  const attempts = [
    () => text.trim(),
    () =>
      text
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/```\s*$/, "")
        .trim(),
    () => {
      const a = text.indexOf("{");
      const b = text.lastIndexOf("}");
      if (a === -1 || b <= a) throw new Error("no braces");
      return text.slice(a, b + 1);
    },
  ];
  for (const get of attempts) {
    try {
      return JSON.parse(get());
    } catch {
      /* try next */
    }
  }
  throw new Error("Model did not return valid JSON");
}
