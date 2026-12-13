# Ririi Movies

[![CI](https://github.com/byree-eg/screenlore/actions/workflows/ci.yml/badge.svg)](https://github.com/byree-eg/screenlore/actions/workflows/ci.yml)

**Find the story that fits your mood tonight.** Ririi Movies is a movie and TV discovery site: a two-minute taste interview builds a preference profile, a deterministic engine ranks the live catalogue against it, and every pick explains the real reasons it scored.

- Live catalogue data, no invented titles. TMDB is the primary source; TVmaze keeps TV browsing and search working with no key at all.
- Bilingual from the ground up: English and Arabic with full RTL.
- Guest-first: taste profile, watchlist and ratings live in the browser. No signup wall.
- Honest scoring: the match percentage is computed from your own answers and labelled as such.
- Server-rendered pages, ISR caching, structured data, sitemap, security headers.

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Data | TMDB API (primary), TVmaze API (keyless fallback for TV) |
| Recommendations | Deterministic hybrid scorer in `src/lib/recommend.ts` |
| Accounts (optional) | Supabase + Postgres schema in `supabase/migrations` |
| Hosting | Vercel Hobby (free) |

## Quick start

```bash
npm install
cp .env.example .env.local   # add TMDB_API_KEY, optionally the rest
npm run dev                  # http://localhost:3000
```

The site runs without any key: TV browsing, search, mood pages and the interview work against TVmaze. Movies, trailers and watch-provider data need a free TMDB API key.

### Environment variables

| Name | Required | Purpose |
|---|---|---|
| `TMDB_API_KEY` | for movies | TMDB v3 key, free for non-commercial use |
| `TMDB_READ_TOKEN` | no | TMDB v4 read token, used instead of the key if present |
| `TMDB_REGION` | no | Watch-provider region (default `EG`) |
| `NEXT_PUBLIC_SITE_URL` | production | Canonical URLs, sitemap, Open Graph |
| `ADMIN_PASSWORD` | for `/admin` | At least 8 characters; no default exists |
| `CRON_SECRET` | for the sync endpoint | Bearer secret for `/api/cron/sync` |
| `GROQ_API_KEY` / `GEMINI_API_KEY` | no | Reserved for an optional AI layer; unused today |
| `NEXT_PUBLIC_SUPABASE_URL` / `..._ANON_KEY` | no | Reserved for the optional account layer |

Secrets never reach the client: every provider call happens in server components or route handlers.

## Scripts

```bash
npm run dev        # development server
npm run build      # production build
npm run start      # serve the production build
npm run typecheck  # tsc --noEmit
npm run lint       # eslint (flat config)
npm run test       # vitest unit tests for the recommendation engine
```

## Routes

| Route | What it does |
|---|---|
| `/[locale]` | Home: trending, latest, top rated, hidden gems, coming soon, genres, moods |
| `/[locale]/find` | The 12-question taste interview and explained results |
| `/[locale]/tonight` | Three picks from the saved profile, reshuffled per visit |
| `/[locale]/movie/[id]`, `/[locale]/tv/[id]` | Detail pages: story, cast, providers, trailer, "Why this fits you", similar titles, JSON-LD |
| `/[locale]/discover` | Advanced search: genre, year range, rating, language, person, sort |
| `/[locale]/compare` | Two titles side by side |
| `/[locale]/watchlist` | Saved titles plus like / dislike / seen feedback that feeds the engine |
| `/[locale]/collections/[slug]` | Editorial pages built from live data |
| `/[locale]/mood/[slug]` | Mood-based picks |
| `/[locale]/admin` | Protected dashboard: source health, env checklist, provider log |
| `/api/health`, `/api/search`, `/api/recommend`, `/api/cron/sync` | JSON endpoints (rate limited) |

## How recommendations work

`src/lib/recommend.ts` scores each candidate on genre overlap, media type, era, similarity to titles you named, shared cast or crew, rating, popularity, hidden-vs-popular preference, language, runtime, pace, twist/mystery signals, tonight's mood and your own feedback. The score is divided by the maximum achievable score for your profile to produce the match percentage, then the list is diversified so one genre cannot dominate. Every contribution that fired becomes a human-readable reason in the page's language. The engine is pure TypeScript with unit tests, so a change in weights is measurable.

## Data and attribution

- This product uses the TMDB API but is not endorsed or certified by TMDB. TMDB data is free for non-commercial use with attribution; commercial use requires a licence from TMDB.
- TV data from TVmaze, licensed CC BY-SA.
- Ririi Movies does not host or stream video; availability points to licensed services.

## Deployment

1. Push the repository to GitHub.
2. Import it into Vercel (Hobby plan, no card).
3. Add the environment variables above.
4. Optionally schedule a daily request to `/api/cron/sync` with the bearer secret.
5. Optional accounts: create a Supabase project and apply `supabase/migrations/0001_init.sql`.

## Project docs

- `docs/RESEARCH-ar.md` — competitor and market research (Arabic)
- `docs/ARCHITECTURE-ar.md` — architecture, scoring weights, database schema, phase status (Arabic)

## Accounts, admin and scheduled work

- **Accounts** run on Supabase Auth: sign up, sign in, password reset, and the taste profile plus watchlist saved on the user so a second device picks them up. Pages: `/[locale]/signup`, `/login`, `/forgot-password`, `/reset-password`, `/account`.
- **Admin** at `/[locale]/admin`, protected by `ADMIN_PASSWORD`. It shows live numbers only: account counts from a `admin_stats()` SQL function, catalogue counts and response time from the active provider, and the last sync runs. Anything unreadable says `unavailable` with the reason instead of showing a zero.
- **Sync** at `/api/cron/sync`, guarded by `CRON_SECRET` (or the server-side service key). Each pass records a row in `public.sync_runs`. `netlify/functions/sync-schedule.ts` runs it every six hours.

## CI/CD

`.github/workflows/ci.yml` runs lint, type check, unit tests and a production build on every push and pull request. On `main` it then waits for the Netlify deploy and smoke-tests the live site (`/en`, `/ar`, `/api/health`, `/en/find`, `/en/signup`, `/en/login`, and the brand string on the home page). Netlify deploys `main` automatically once the push lands.
