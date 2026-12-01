export type Topic = {
  id: string;
  name: string;
  short: string; // label on the wheel
  color: string;
  suggestions: string[];
};

export const TOPICS: Topic[] = [
  {
    id: "literature",
    name: "Literature & fiction",
    short: "Literature",
    color: "#f4a6b8",
    suggestions: ["Pride and Prejudice", "1984", "Frankenstein"],
  },
  {
    id: "poetry",
    name: "Poetry",
    short: "Poetry",
    color: "#c9b3f0",
    suggestions: ["Haiku", "Sonnets", "Modernist poetry"],
  },
  {
    id: "philosophy",
    name: "Philosophy",
    short: "Philosophy",
    color: "#8ec5e8",
    suggestions: ["Stoicism", "Existentialism", "Ethics"],
  },
  {
    id: "psychology",
    name: "Psychology & the mind",
    short: "Psychology",
    color: "#8fd3b6",
    suggestions: ["Cognitive biases", "Habits", "Memory"],
  },
  {
    id: "science",
    name: "Science",
    short: "Science",
    color: "#f6d05c",
    suggestions: ["Photosynthesis", "Evolution", "Plate tectonics"],
  },
  {
    id: "technology",
    name: "Technology",
    short: "Technology",
    color: "#f28b82",
    suggestions: ["Transistors", "Machine learning", "The internet"],
  },
  {
    id: "astronomy",
    name: "Astronomy & space",
    short: "Astronomy",
    color: "#7cc6c6",
    suggestions: ["Black holes", "Exoplanets", "The Moon"],
  },
  {
    id: "mathematics",
    name: "Mathematics",
    short: "Mathematics",
    color: "#d6a6e8",
    suggestions: ["Prime numbers", "Infinity", "Probability"],
  },
  {
    id: "history",
    name: "World history",
    short: "History",
    color: "#b5d99c",
    suggestions: ["The printing press", "The Silk Roads", "The Roman Empire"],
  },
  {
    id: "economics",
    name: "Economics & business",
    short: "Economics",
    color: "#f5b05e",
    suggestions: ["Supply and demand", "Inflation", "Startups"],
  },
  {
    id: "art",
    name: "Art & architecture",
    short: "Art & design",
    color: "#f08fb1",
    suggestions: ["Impressionism", "Gothic cathedrals", "Bauhaus"],
  },
  {
    id: "mythology",
    name: "Mythology & world cultures",
    short: "Mythology",
    color: "#9fd0f0",
    suggestions: ["Norse myths", "Japanese tea ceremony", "Day of the Dead"],
  },
];

export const getTopic = (id: string | null | undefined) =>
  TOPICS.find((t) => t.id === id);
