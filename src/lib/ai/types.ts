import { z } from "zod";

export const SessionSchema = z.object({
  kind: z.string().min(2).max(30),
  summary: z.string().min(40),
  sections: z
    .array(z.object({ title: z.string().min(2), body: z.string().min(20) }))
    .min(2)
    .max(4),
  quiz: z
    .array(
      z
        .object({
          question: z.string().min(5),
          options: z.array(z.string().min(1)).min(3).max(4),
          answerIndex: z.number().int().min(0),
          explanation: z.string().min(5),
        })
        .refine(
          (q) => q.answerIndex < q.options.length,
          "answerIndex out of range",
        ),
    )
    .min(3)
    .max(6),
  reflection: z.string().min(10),
});

export type Source = { title: string; url: string };
export type SessionContent = z.infer<typeof SessionSchema> & {
  sources: Source[];
  provider: string;
};

export type Prompt = { system: string; user: string };
export type RawResult = { text: string; sources: Source[] };
