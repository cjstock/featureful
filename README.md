# Featureful

An AI-first feature intelligence system. Everyone (Customers, Support agents
and PMs) can submit Requests and toggle their Support on Problems; the AI turns
Requests into underlying Problems, scores them, and helps a PM decide. See `GLOSSARY.md` for the vocabulary. Runs
locally only.

## Prerequisites

- Node.js 26 or newer (what CI tests) and npm
- An Anthropic API key

## Install

```bash
npm install
```

## Environment

```bash
cp .env.example .env
```

Then set `ANTHROPIC_API_KEY` in `.env`. Optionally set `DATABASE_PATH`
(defaults to `data/featureful.db`). The Claude model name lives in one
constant, `CLAUDE_MODEL` in `src/lib/config.ts`.

## Database

The app uses SQLite (via Drizzle). Apply the migrations in `drizzle/` with:

```bash
npm run db:migrate
```

The app also applies pending migrations itself when it first opens the
database, so this step is optional. On an empty database the app adds a few
people (Customers Alex, Priya and Marco, Support agent Dana, PM Sam) so the
identity switcher works.

If you change `src/db/schema.ts`, generate a new migration with
`npm run db:generate`. To start over, delete the `data/` folder.

## Seed demo data

```bash
npm run seed
```

This wipes the database and rebuilds a coffee-tracking app demo: 8 Customers
(home roasters and brewers), Support agent Dana, PM Sam, the default Product
Strategy, and about 25 Requests (with deliberate near-duplicates) submitted
through the real Intake pipeline, then every Problem is evaluated. Re-running
it starts over from scratch. The data lives in `scripts/seed-data.ts`.

**It calls the Anthropic API**: one call per Request plus one per Problem,
about 45 calls in all (a few minutes; roughly $0.50 to $1 with the default
model). It runs sequentially, never retries a failed call itself, and aborts
rather than make more than 60 calls (`npm run seed -- --max-ai-calls=<n>` to
change). It needs `ANTHROPIC_API_KEY` in `.env` and stops immediately without
it. To check the pipeline offline, `npm run seed -- --dry-run` uses a fake
Matcher, skips evaluation and writes to an in-memory database (add
`--db=<path>` to keep it).

## Run the dev server

```bash
npm run dev
```

Open http://localhost:3000 and pick who you are from the switcher in the
header. Your choice is stored in a cookie.

## Match review: how the Matcher learns

Every submitted Request records a Matching decision: what the Matcher proposed
and what the submitter chose. PMs work through these in the review queue
(**Match review** in the header, `/review`) and Confirm, Move (to another
Problem) or Split (into a new Problem) each one, with an optional note. Moving
or splitting relocates the Request and its Support and re-evaluates the
affected Problems.

The Matcher learns from these reviews in its prompt (ADR 0002): it sees up to
20 recent Matching examples, corrections first. (Boundary notes, short
per-Problem statements distilled from reviews, were cut: an ablation found
no evidence of benefit on its cases, at +31% cost, because it hit its ceiling:
ADR 0003.)

## AI calls

Every AI call (the Matcher, the Evaluator and the two writers) uses one model;
[docs/ai-models.md](docs/ai-models.md) gives the rationale per module and when a
cheaper model would be tried. Every AI call goes through
`aiGenerate` in `src/lib/ai.ts`, the only file allowed to import the AI SDK
(ESLint enforces it). Each attempt is sent once, without retries, with an
output cap per module (`AI_MAX_OUTPUT_TOKENS` in `src/lib/config.ts`), and
recorded in `ai_calls`: module, model, prompt version (a short hash of the
system prompt), tokens, cost from the price table in config, latency, outcome
(`ok`, `error`, `parse_failed`, ...), who triggered it, its source (`app`,
`seed` or `eval`) and the full prompt and output. Matching decisions store the
prompt version and AI call id. PMs see a line such as
"Matcher · v3f9a · $0.004 · 1.2s · view prompt" on each Matching decision in
Match review and on each Problem's evaluation; "view prompt" shows the stored
prompt and output, to PMs only.

## Tests and checks

```bash
npm test            # Vitest, once
npm run test:watch  # Vitest in watch mode
npm run typecheck   # tsc --noEmit
npm run lint        # ESLint
```

### Matcher eval

`npm run eval` replays the seed Requests through intake and runs the
fixed-state cases in `evals/matcher/cases.ts` against the real Matcher, scores
them, and gates the result against `evals/baseline.json`. It costs money
(about 40 Matcher calls), so it is never part of `npm test`; it estimates its
cost first and stops at 120 AI calls or $1.50 per run. Its Matcher calls go through
`aiGenerate` with source `eval`, and their AI call records stay in the run's
in-memory database.

```bash
npm run eval -- --estimate         # offline cost estimate, no AI calls
npm run eval                       # live run, gated against the baseline
npm run eval -- --write-baseline   # live run that rewrites evals/baseline.json
```

The replay blocks on Wrong merges (precision more than 0.05 below the baseline)
and on Missed matches beyond noise (3 or more Problems above the expected
count); F1 and recall are reported, not gating ([ADR 0004](docs/adr/0004-eval-replay-gates-on-wrong-merges.md)).
A red eval is investigated, never re-run to get green.

In CI the `eval` job runs it only when AI files change. Change the baseline only
in a Yellow-or-higher-lane PR.
