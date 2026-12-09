# 03: How /review gets demo-able metrics without faking them

Type: grilling
Status: resolved
Blocked by: none

## Question

How does the demo database reach n ≥ 10 for the `/review` header stats (spot-check PM agreement, escalation rate,
Regression cases) and the Details (time to decision, cost per Request)? The rule is to go through the real actions, not
to write Statuses directly. Open points:
- Which actions run (submit, auto-accept, spot check, Move/Split, Status changes), and as which seeded people?
- Does it use the live Matcher (paid, under the budget guard) or the offline model stand-in? How is the output labelled
  so a demo can't pass for real PM data?
- How are decision times made non-zero but honest (real elapsed time vs simulated clock), given `first_decided_at`?
- Is it part of `npm run seed` or a separate script, and what does the demo DB look like at 15:30?

## Answer

Grilled 2026-12-08. A new **"PM activity" phase inside `npm run seed`** drives the real actions on one simulated
timeline. Nothing writes metrics or Statuses directly.

- **Matcher:** the live Matcher, under the seed meter (source `seed`). The offline stand-in stays for `--dry-run`
  (CI/tests) only, because it matches on the `group` hint and would make agreement meaningless.
- **Verdicts:** fixed by the seed's `group` answer key, not chosen. Confirm when the Matcher's pick is the group's
  Problem; Move when the group's Problem exists but the Matcher picked another; Split when the Matcher attached a
  Request whose group has no Problem yet. The reviewer is Sam (PM), through the real Match review action, with a written
  note on each Move/Split.
- **Scope of reviews:** Sam reviews every Escalated decision and no Auto-accepted ones. Whatever n results is shown;
  nothing is forced.
- **PM agreement rate (spot checks) stays honestly "too few"** (about 2–3 spot checks from 27 decisions, because the 10%
  sample only covers decisions with no other reason). Getting to n ≥ 10 would need about 120–150 decisions; that was
  rejected, and gaming which decisions get sampled was ruled out. This is a rehearsed talking point: "it refuses to give
  a rate on n = 3". Escalation agreement sits next to it.
- **Timeline:** the back-dating is re-spread so about 12 of the 27 Requests fall in the last 7 days and the rest go back
  to 58 days, so the Escalation rate and Cost per Request reach n ≥ 10. Reviews and Status changes run with an injected
  `now` on the same timeline (`changeStatus(db, id, input, now)`, `src/lib/decision-note.ts:33`).
- **Statuses:** 11 of the about 16 Problems are decided (4 Planned, 2 In progress, 2 Shipped, 3 Declined), each with a
  hand-written Decision note in `scripts/seed-data.ts` (no AI-drafted notes, no extra spend). 5 stay Open. Time to
  decision n = 11.
- **Label:** `/review` shows a "Seeded demo data" notice whenever `ai_calls` has a row with source `seed`. No schema
  change.
- **Demo DB:** one real seed against `data/featureful.db` before the 12:00 freeze (this also brings the local DB up to
  date on migrations), then a copy to `data/demo-2026-12-09.db` for rehearsal restores. Its Move/Split reviews are the
  source for ticket 04's one real `npm run eval:pull` cycle.
- **Budget:** about 27 Matcher + about 16 Evaluator calls ≈ 43 calls, under the seed limit (60 calls / $1); about
  $0.25–0.40 of the $3.
- **Expected `/review` at 15:30:** Escalation rate, Cost per Request, time to decision and Regression cases marked show
  numbers. Escalation agreement shows a number if at least 10 decisions escalate. PM agreement shows "too few".
