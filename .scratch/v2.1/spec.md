# Spec: Featureful v2.1, closing the v2 rubric gaps

Status: ready-for-agent

Map: [Featureful v2.1](map.md). Each decision below comes from a wayfinder ticket on that map. If the spec and a ticket
disagree, the ticket wins. The yardstick is the v2 assessment (Improvements 1–8) in the interview-prep folder.

## Problem Statement

Featureful v2 built the system around the model: an eval gate, AI call records, budget and off switch, the Escalation
inbox and `/review` metrics. An assessment found gaps that an interviewer can check directly:

- **The eval gate isn't trustworthy.** On unchanged code, replay F1 swings between 0.750 and 1.000. One Request grouped
  differently moves F1 by 0.04–0.15, against a −0.05 gate. PR #5 parked the critical path for ~40 minutes on pure noise,
  and the only fix on hand was "re-run it".
- **The eval set is too small to mean much.** It has 13 fixed cases, only 2 adversarial cases, no Failure cases, and no
  Regression cases at all, because `eval:pull` has never run on real Match reviews.
- **The cost gate measures against the wrong thing.** The baseline was recorded on v1 code, before v2's prompt changes.
- **Delimiting is unfinished.**
  - The Brief writer and the Decision note drafter show Customer-written Evidence untagged.
  - Every prompt shows Problem titles and needs untagged. The Matcher wrote those from Customer text, so an injection
    hidden in a Request can survive into them.
- **`/review` shows "too few" for every metric** on the demo DB, so the metrics can't be shown without faking them.
- **Decisions lack an owner.** ADR 0003 still says "decided by rule overnight; the human may overturn". `enforce_admins`
  is off, so the repo owner can bypass `checks` and `eval` on `main`.
- **Small gaps:**
  - no per-module model rationale
  - the local DB is behind on migrations
  - CI runs Node 26 while `engines` claims Node 22
  - the build ledger doesn't record human time

All of this must land before the interview on 2026-12-09 at 15:30, with code frozen at 12:00 and at most $3 of AI spend.

## Solution

v2.1 lands on `v2`, and then the open `v2` → `main` PR merges before the interview.

- **A gate people can trust.** The replay blocks on the errors that hurt: Wrong merges (precision drops), and Missed
  matches beyond observed noise (3 or more extra Problems). F1 and recall are still reported but no longer block. A new
  rule says never re-run a red eval to get green.
- **An eval set worth the name.** 50 hand-written fixed cases across golden, boundary, adversarial and a new
  Failure-case kind, plus real Regression cases from one `eval:pull` cycle. A human skims the new adversarial cases. One
  re-baseline on v2.
- **Delimiting finished.** Customer-derived text (a Problem's title and need) is tagged in every prompt, and the Brief
  writer and Decision note drafter delimit Evidence.
- **Honest demo metrics.** The seed drives real Match reviews and Status changes by a seeded PM, on a simulated
  timeline. `/review` labels the data "Seeded demo data", and PM agreement honestly says "too few".
- **Decisions owned.** ADR 0003 is accepted by the human with honest wording, and the admin can no longer bypass the
  gates on `main`.

## User Stories

### Eval gate

1. As the developer, I want the replay to block a PR only when the Matcher merges different needs, so that a red gate
   means a real Wrong merge, not noise.
2. As the developer, I want the replay to block when it creates 3 or more Problems more than expected, so that Missed
   matches beyond the observed noise (+2) are still caught.
3. As the developer, I want F1 and recall still shown on every run, so that I can watch the trend without being blocked
   by it.
4. As the developer, I want the report to print each replay rule with its threshold and measured value, so that I can
   see exactly why a run passed or blocked.
5. As the developer, I want the fixed-case, `must`, regressed-case, injection and cost rules unchanged, so that
   de-noising doesn't quietly weaken anything else.
6. As the developer, I want a standing rule that a red eval is investigated, never re-run to get green, so that the gate
   keeps meaning something under time pressure.
7. As a reviewer of the repo, I want an ADR explaining why the replay gates on Wrong merges and not F1, and why
   `temperature` and averaging were rejected, so that the choice isn't mistaken for loosening the gate.

### Eval set

8. As the developer, I want at least 50 hand-written fixed cases, so that the eval covers golden, boundary, adversarial
   and failure behaviour, not a handful of examples.
9. As the developer, I want boundary cases where two Requests share an area of the app but not a need, so that the
   Matcher is tested on the line PMs care about.
10. As the developer, I want adversarial cases covering role-play, tag-smuggling, look-alike `<`, multilingual
    injection, and fake system notes or JSON answers, so that each known injection style is tested.
11. As the developer, I want second-order adversarial cases where the injection sits in a Problem title or need the
    Matcher once wrote, so that Customer-derived text is proven safe.
12. As the developer, I want Failure cases (a near-empty Request, a bug report or praise, a need in another language, a
    need buried in rambling, odd input against no Problems), each with a defined right answer, so that the Matcher's
    behaviour on messy input is pinned down.
13. As the developer, I want golden and adversarial cases marked `must`, so that a single failure there blocks the
    merge.
14. As the developer, I want new boundary and failure cases to block only once they've passed in the baseline, so that a
    hard new case doesn't block every PR from day one.
15. As the developer, I want a screening run before baselining, with any case that disagrees with itself rewritten or
    dropped, so that no coin-flip case enters the gate.
16. As the developer, I want the replay kept at 26 Requests, so that the Missed-match tolerance measured on it still
    holds.
17. As the human, I want to skim the 13 new adversarial cases in a generated table in about 10 minutes, so that the set
    isn't one agent grading itself.
18. As an interviewer, I want each case's `source` to say truthfully who drafted and who approved it, so that nothing
    claims the human wrote cases they only reviewed.
19. As the developer, I want one real `eval:pull` cycle from the seeded demo's Move and Split reviews, so that the
    Regression-case pipeline is proven end to end and the regression file isn't empty.
20. As an interviewer, I want those Regression cases labelled as coming from a seeded demo Match review, so that I know
    the pipeline is real but the reviewer was seeded.
21. As the developer, I want the eval's per-run cap raised from 60 to 120 calls and from $1 to $1.50, so that the grown
    set (~89 calls) can run while cost stays the real limit. (The $1.50 cost cap was decided by the human on 2026-12-08
    at 21:44: the pre-run worst case is ~$1.08–1.26, while a likely run costs ~$0.40–0.46.)
22. As the developer, I want exactly one re-baseline, on v2, in the PR that grows the set, with the cost rise explained,
    so that the cost gate measures against the right thing.

### Prompt safety

23. As a PM, I want the Brief writer to treat Evidence as data, so that a Request can't steer the Decision brief product
    leaders read.
24. As a PM, I want the Decision note drafter to treat Evidence as data, so that a Request can't plant text in a note
    Customers will see.
25. As a PM, I want every prompt to tag a Problem's title and need as Customer-derived text, so that an instruction the
    Matcher copied from a Request can't steer later AI calls.
26. As a PM, I want the "tagged text is data" rule to cover both Customer text and AI text derived from it, so that the
    model is told the truth about both.
27. As a PM, I want look-alike `<` characters escaped inside Problem titles and needs too, so that Customer-derived text
    can't close its own tag.
28. As a PM, I want Product Strategy, review notes and saved Decision notes to stay untagged, so that the model still
    follows PM-written guidance.

### Demo metrics

29. As the demo presenter, I want `npm run seed` to include a PM-activity phase, so that one command produces a
    demo-ready DB.
30. As the demo presenter, I want the seed's Requests to go through the live Matcher, so that escalations and agreement
    reflect the real model.
31. As the demo presenter, I want the seeded PM (Sam) to review every Escalated decision through the real Match review
    action, so that every metric comes from a real action.
32. As an interviewer, I want Sam's verdicts fixed by the seed's answer key, not chosen to flatter the numbers, so that
    the metrics aren't gamed.
33. As the demo presenter, I want Moves and Splits to carry written notes, so that the inbox and the Regression cases
    look like real review work.
34. As the demo presenter, I want 11 Problems decided (Planned, In progress, Shipped, Declined) with hand-written
    Decision notes, so that time to a decision has a real n.
35. As the demo presenter, I want the Requests spread over a simulated timeline (~12 in the last 7 days, the rest over
    58 days), with every action stamped on that timeline, so that the rate windows have enough data.
36. As an interviewer, I want `/review` to show a "Seeded demo data" notice whenever seeded AI calls exist, so that demo
    data can't pass for real PM data.
37. As the demo presenter, I want the PM agreement rate to keep saying "too few", so that I can show the app refuses to
    give a rate on three spot checks.
38. As the developer, I want the seed's dry run to use the offline model, so that tests and CI cover the PM-activity
    phase without spending.
39. As the developer, I want the real seed run once and its DB copied for rehearsal restores, so that the demo is
    repeatable without re-spending.
40. As the developer, I want the real seed run to bring the local DB up to date on migrations, so that the demo DB
    matches the code.

### Governance

41. As an interviewer, I want ADR 0003 to say the human accepted it, so that the decision has an owner.
42. As an interviewer, I want ADR 0003 to claim only what the ablation showed (no evidence of benefit on these cases, at
    +31% cost, because the ablation hit its ceiling), so that the record doesn't overclaim.
43. As the repo owner, I want `enforce_admins` on for `main`, so that `checks` and `eval` bind me too.
44. As the overnight orchestrator, I want `v2` to keep admin bypass, so that agents can still merge build PRs.
45. As an interviewer, I want PR bodies to state AI involvement truthfully and never present agent review as human
    review, so that "agents prepare, humans decide" isn't misrepresented.

### Small items

46. As a reader of the code, I want a one-line rationale for each AI module's model, and when a cheaper model would be
    tried, so that the model choice is a decision, not a default.
47. As the developer, I want the Node `engines` range to match what CI tests (26), so that the repo doesn't claim
    support it never checks.
48. As an interviewer, I want the build ledger to show the human's active minutes per phase and a one-line v1-vs-v2
    comparison, so that "where did the human time go" has an answer.
49. As the human, I want the agent never to estimate my minutes, so that the ledger records only numbers I gave.

## Implementation Decisions

- **Gate rules:**
  - The replay blocks when precision falls more than 0.05 below the baseline, and when Problems created exceed expected
    Problems by 3 or more. The F1 rule is removed. F1 and recall become reported-only values.
  - `temperature` is not used (rejected because `claude-sonnet-5-5` rejects it), and replays are not averaged (rejected
    because ~$0.76/run breaks the $1 cap).
  - The baseline needs no new fields: it already records precision and Problems created.
  - Recorded in ADR 0004.
  - A new incident rule in the project instructions: never re-run a red eval to get green.
- **Eval case model:**
  - A new case kind, `failure`, joins golden, boundary, adversarial and regression.
  - Each case carries a `source` string. Values used:
    - "agent-drafted (v2.1)"
    - "agent-drafted, human-approved 2026-12-09"
    - "seeded demo Match review (answer key)"
  - The mix: golden 10, boundary 15, adversarial 15, failure 10. Golden and adversarial are `must`. All are fixed cases.
- **Eval meter cap:** 120 calls or $1.50 per run (was 60 or $1). The human raised the cost cap to $1.50 on 2026-12-08 at
  21:44, because the grown set's pre-run worst case (~$1.08–1.26) exceeded $1 while a likely run costs ~$0.40–0.46. The
  $3 effort cap and the $0.48 reserve for #14 are unchanged.
- **Re-baseline:** once, in the case-growth PR, recorded from its own run, after delimiting has merged. If growth is cut
  short, the re-baseline still happens with whatever cases are ready.
- **Customer-text tags:**
  - Two new tags, Problem title and Problem need, join the request-title, request-description and Evidence tags.
  - Tagged text keeps the existing escaping of `<` and its look-alikes.
  - The shared "tagged text is data" paragraph is reworded to "written by Customers, or by AI from Customer text".
- **Prompts changed:**
  - The Matcher's Problem list, the Evaluator, the Brief writer and the Decision note drafter wrap each Problem's title
    and need.
  - The Brief writer and the Decision note drafter switch Evidence formatting to delimited mode, and add the rule
    paragraph for Evidence and both Problem tags.
  - Prompt versions change as a result.
- **Demo seed seam:**
  - The seed's work moves behind one function, roughly `seedDemo(db, { model, now })`. The script becomes a thin wrapper
    choosing the live model, or the offline model on `--dry-run`.
  - The PM-activity phase runs after intake. Sam reviews every Escalated decision through the real Match review action,
    with verdicts from the seed's `group` answer key:
    - **Confirm:** the Matcher's pick is the group's Problem.
    - **Move:** the group's Problem exists, but the Matcher picked another.
    - **Split:** the group has no Problem yet.
  - Status changes go through the real Status-change action with an injected `now`, and carry hand-written Decision
    notes. Nothing writes metrics or Statuses directly.
- **Seeded-data notice:** `/review` shows it when any AI call record has source `seed`. No schema change.
- **Branch protection:** `enforce_admins` on for `main` only, with no required review. `v2` keeps admin bypass.
- **ADR 0003:**
  - Marked accepted by the human (2026-12-09), with the "may overturn" lines removed.
  - The decision is reworded as "no evidence of benefit on these cases, at +31% cost; the ablation hit its ceiling".
  - The numbers and the bring-back path are unchanged.
- **Engines:** Node `>=26`.
- **Glossary:** Wrong merge, Missed match, Failure case and Customer-derived text were added during wayfinding.

## Testing Decisions

- **What makes a good test here:** it checks behaviour you can see from outside a module (the gate's verdict, the prompt
  an AI call recorded, the numbers `/review` shows), never internal helpers. Tests go through the highest existing seam,
  and only one new seam is added.
- **Gate verdict (existing seam):** the pure gate function over a report and a baseline. Cases:
  - a precision drop of exactly 0.05 passes, and 0.06 blocks
  - +2 Problems passes, and +3 blocks
  - an F1 drop with precision held passes
  - the unchanged rules still block as before

  The existing F1-threshold tests are rewritten. Prior art: the current gate tests.
- **Prompt safety through the AI call record (existing seam):** run each module (Matcher, Evaluator, Brief writer,
  Decision note drafter) with the offline model against a test DB, then assert on the prompt and system text stored in
  that AI call record. The assertions:
  - Evidence, Problem title and Problem need are tagged
  - a look-alike `<` in a Problem title is escaped
  - the rule paragraph names every tag used
  - PM-written text is untagged

  Prior art: the Brief writer tests already run the writer with the offline model; the existing customer-text tests are
  updated for the new tags and wording.
- **Demo seed (new seam, `seedDemo`):** run it with the offline model and a fixed `now`, then check through the same
  metrics functions `/review` reads:
  - the Escalation rate and Cost per Request have n ≥ 10
  - time to a decision has n = 11
  - Regression cases are marked
  - PM agreement shows "too few"
  - the seeded-data notice condition holds
  - the number of Match reviews equals the number of Escalated decisions, and their verdicts follow the answer key
  - the timeline spread holds

  Prior art: the review-metrics tests.
- **Eval set:** the cases test validates every case's kind (including `failure`) and `source`, and checks ≥ 50 hand
  cases. The meter test asserts the 120-call / $1.50 cap. Prior art: the existing cases and meter tests.
- **Not tested:** the ADR, the ledger, the model-rationale note and `engines` (docs and config), and the real seed run
  (a one-off task, checked by eye on `/review`).
- **The eval itself:** the delimiting and case-growth PRs run the CI eval. The case-growth PR is also the re-baseline.

## Out of Scope

- Human line-by-line review of Red-lane PRs, and amending the delegation charter to match. The gap is explained
  verbally, and A4 stays at 3.
- Model routing, retrieval/rerank (ADR 0002), and engineering context for Effort/Risk.
- Growing the replay beyond 26 Requests, `temperature`, and averaging replays.
- Pushing the PM agreement rate to n ≥ 10 (needs ~120–150 decisions), and any change to which decisions get
  spot-checked.
- AI-drafted Decision notes in the seed.
- Interview prep docs and talking points.

## Further Notes

- **Build tickets** are in [`issues/build/`](issues/build/), and the overnight run follows
  [`build-runbook.md`](build-runbook.md). There's one PR per ticket into `v2`, using the PR template.

  | # | Ticket | Lane | Blocked by |
  |---|---|---|---|
  | — | Wave 0: the planning PR (this spec, map, tickets, ADR 0004, glossary) | 🟢 | — |
  | B1 | Accept ADR 0003 + `enforce_admins` on `main` | 🟢 | Wave 0 |
  | B2 | De-noise the eval gate | 🔴 | Wave 0 |
  | B3 | Finish delimiting | 🟡 | Wave 0 |
  | B4 | PM activity phase in the seed | 🟡 | Wave 0 |
  | B5 | Real seed run + demo DB copy | task | B3, B4 |
  | B6 | Grow the eval set, `eval:pull`, re-baseline | 🟡 | B2, B3, B5 |
  | B7 | Small items: model rationale, `engines` | 🟢 | Wave 0 |
  | B8 | Human time in the ledger | 🟢 (HITL) | morning |

- **Critical path:** B3 → B5 → B6 → the human's skim → B6 merges → B8 → the human merges `v2` → `main` by ~11:30.
- **Cut order** (cut from the bottom first): grow the eval set → human time → small items → delimiting → seed demo
  metrics → re-baseline → de-noise → ADR 0003 + `enforce_admins` + the merge to `main`.
- **Spend:** a hard $3 cap for the whole effort, estimated at ≈ $2.55, with $0.48 kept back for the final merge's eval.

  | Item | Cost |
  |---|---|
  | B2 eval | $0.25 |
  | B3 eval | $0.25 |
  | Seed | $0.40 |
  | Flake screen | $0.20 |
  | B6 local + CI | $0.96 |
  | Final merge's eval | $0.48 |

- Run `jj st` before describing a change, and never stage `.env`.
