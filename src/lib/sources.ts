// Trusted sites. `domain` feeds the web-search allow-list; `search` builds a
// fallback link when live search is off.
export const SITES = {
  B: {
    name: "Britannica",
    domain: "britannica.com",
    search: "https://www.britannica.com/search?query=",
  },
  SEP: {
    name: "Stanford Encyclopedia of Philosophy",
    domain: "plato.stanford.edu",
    search: "https://plato.stanford.edu/search/searcher.py?query=",
  },
  IEP: {
    name: "Internet Encyclopedia of Philosophy",
    domain: "iep.utm.edu",
    search: "https://iep.utm.edu/?s=",
  },
  SI: {
    name: "Smithsonian",
    domain: "si.edu",
    search: "https://www.si.edu/search?edan_q=",
  },
  KA: {
    name: "Khan Academy",
    domain: "khanacademy.org",
    search: "https://www.khanacademy.org/search?page_search_query=",
  },
  PF: {
    name: "Poetry Foundation",
    domain: "poetryfoundation.org",
    search: "https://www.poetryfoundation.org/search?query=",
  },
  GUT: {
    name: "Project Gutenberg",
    domain: "gutenberg.org",
    search: "https://www.gutenberg.org/ebooks/search/?query=",
  },
  LOC: {
    name: "Library of Congress",
    domain: "loc.gov",
    search: "https://www.loc.gov/search/?q=",
  },
  MIT: {
    name: "MIT OpenCourseWare",
    domain: "ocw.mit.edu",
    search: "https://ocw.mit.edu/search/?q=",
  },
  NASA: { name: "NASA", domain: "nasa.gov", search: "" },
} as const;

type SiteKey = keyof typeof SITES;

const TOPIC_SITES: Record<string, SiteKey[]> = {
  literature: ["B", "GUT", "LOC"],
  poetry: ["PF", "B", "LOC"],
  philosophy: ["SEP", "IEP", "B"],
  psychology: ["B", "KA", "MIT"],
  science: ["B", "KA", "SI", "NASA"],
  technology: ["B", "MIT", "SI"],
  astronomy: ["NASA", "B", "SI", "KA"],
  mathematics: ["KA", "MIT", "B"],
  history: ["B", "LOC", "SI"],
  economics: ["B", "KA", "LOC"],
  art: ["SI", "B", "LOC"],
  mythology: ["B", "SI", "GUT"],
};

export const allowedDomains = (topicId: string) =>
  (TOPIC_SITES[topicId] ?? ["B"]).map((k) => SITES[k].domain);

export const fallbackSources = (topicId: string, subtopic: string) =>
  (TOPIC_SITES[topicId] ?? ["B"])
    .filter((k) => SITES[k].search)
    .map((k) => ({
      title: `${SITES[k].name}: ${subtopic}`,
      url: SITES[k].search + encodeURIComponent(subtopic),
    }));
