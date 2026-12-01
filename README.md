# 🎟️ Ticket to Wonder

Expand your intellect in any topic and learn something new. Spin a Ferris wheel of 12 topics, pick a subtopic, and get an AI-written session: summary, adaptive detail sections, trusted-source links, a quiz, and a reflection. Earn tickets and prize ribbons.

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js (App Router) + TypeScript |
| Styling | Plain CSS variables (fairground theme, light and dark) |
| Auth + DB | Supabase (email/password, Postgres, row-level security) |
| AI | Swappable provider layer: **Claude** (default), **Gemini** (free tier), or **mock** (no key) |
| Validation | Zod |

## Run it

```bash
npm install
cp .env.example .env.local   # then fill in the Supabase values
npm run dev
```

1. Create a free project at supabase.com. Copy the project URL and anon key into `.env.local`.
2. In the Supabase SQL editor, run `supabase/schema.sql`.
3. For quick local testing, turn off **Confirm email** under Authentication > Providers > Email.
4. Leave `AI_PROVIDER=mock` to try the whole flow with placeholder content and no API key.

## Switching AI providers

Set `AI_PROVIDER` in `.env.local`:

| Value | Needs | Notes |
|---|---|---|
| `mock` | nothing | Labelled placeholder text. Good for development and offline demos. |
| `anthropic` | `ANTHROPIC_API_KEY` | Uses the model in `ANTHROPIC_MODEL`. With `USE_WEB_SEARCH=true`, sources come from live search restricted to trusted sites. |
| `gemini` | `GEMINI_API_KEY` | Google AI Studio free tier. No live search, so sources fall back to trusted-site search links. Check AI Studio for the current free model name. |

If the chosen provider has no key, the app quietly falls back to mock. Adding a provider means one new file in `src/lib/ai/` and one line in `src/lib/ai/index.ts`.

## How a session is made

1. The browser sends the topic and subtopic to `POST /api/session` with the user's Supabase token.
2. The server checks the token, validates the input, and looks for a cached result (same topic + subtopic).
3. On a miss it applies a per-user hourly limit, builds the prompt, and calls the provider.
4. `extractJson` handles messy replies (code fences, preambles), then Zod validates the shape. One retry on failure.
5. Sources come from the search tool's own results, never from URLs the model wrote.
6. The result is cached for everyone and returned.

## Security notes

- AI keys live on the server only. The browser never calls an AI provider.
- Row-level security: users can only read and write their own rides. `content_cache` has no public policies.
- Points are computed by the database, not the client. The quiz score is still reported by the client, which is fine for a prototype. For production, grade answers on the server.
- The rate limiter is in-memory. On serverless hosting, use a shared store such as Upstash Redis.
- Set a monthly spend limit in your AI provider's console.

## Roadmap ideas

Server-side grading, streak badges, sound effects, a "flag this content" button, and a share card for finished rides.
