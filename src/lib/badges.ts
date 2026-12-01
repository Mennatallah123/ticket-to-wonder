export type Ride = {
  id: string;
  topic_id: string;
  subtopic: string;
  score: number;
  total: number;
  points: number;
  perfect: boolean;
  reflection: string;
  created_at: string;
};

export const TOPIC_COUNT = 12;

export const BADGES: {
  name: string;
  hint: string;
  earned: (r: Ride[]) => boolean;
}[] = [
  {
    name: "First ride",
    hint: "Finish one session",
    earned: (r) => r.length >= 1,
  },
  {
    name: "Five rides",
    hint: "Finish five sessions",
    earned: (r) => r.length >= 5,
  },
  {
    name: "Perfect score",
    hint: "Answer every quiz question right",
    earned: (r) => r.some((x) => x.perfect),
  },
  {
    name: "Explorer",
    hint: "Try all 12 topics",
    earned: (r) => new Set(r.map((x) => x.topic_id)).size >= TOPIC_COUNT,
  },
  {
    name: "Thoughtful",
    hint: "Write three reflections",
    earned: (r) => r.filter((x) => x.reflection.trim()).length >= 3,
  },
];

export const totalPoints = (r: Ride[]) => r.reduce((a, x) => a + x.points, 0);
