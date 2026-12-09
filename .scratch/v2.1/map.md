# Map: Featureful v2.1, closing the v2 rubric gaps before the interview

Type: map (wayfinder:map)

## Destination

A handoff-ready v2.1 spec (`.scratch/v2.1/spec.md`) and laned build tickets (`.scratch/v2.1/issues/build/`) that close
the gaps scored in `~/projects/metacto-interview-prep/06-assessment-featureful-v2.md`. They land on `v2`, and PR #14
then merges to `main` before the interview on **2026-12-09 at 15:30**. Target scores: A7 3→4, B5 3→4, B8 3→4. A4 stays
at 3 by choice (see Notes).

## Notes

- **Domain:** Featureful (`GLOSSARY.md`, `docs/adr/`, `.scratch/v2/spec.md`, `.scratch/v2/build-status.md`). Use the
  glossary's language and update it inline (domain-modeling).
- **The yardstick:** `06-assessment-featureful-v2.md`: Critiques 1–8 and Improvements 1–8. `02-assessment-rubric.md`
  defines what a 4 needs.
- **Skills:** grilling + domain-modeling for grilling tickets, research for research tickets, codebase-design when
  placing the seeding script or changing the eval runner.
- **Standing decisions from charting (2026-12-08):**
  - **Land on `v2` before PR #14 merges.** Merge #14 to `main` after v2.1 lands, before the interview.
  - **No human code review.** The charter's Red-lane "line-by-line" rule stays as written. The gap is explained verbally
    in the interview, not amended in the repo. A4 stays at 3. The agent never writes review comments in the human's
    name, and never presents agent review as human review.
  - **Branch protection:** no required review on `main`; turn `enforce_admins` on so `checks` + `eval` bind the admin
    too.
  - **ADR 0003 accepted:** reword it as "no evidence of benefit on these cases, at +31% cost; the ablation hit its
    ceiling", not "notes don't help". Remove the "may overturn" line.
  - **Scope:** all 8 assessment improvements except #1's human review, plus the small items (glossary terms, model
    rationale per module, local DB migrations, CI Node vs `engines`).
  - **Eval cases:** agent-drafted; the human skims and approves about 10 adversarial cases (a ~10-minute skim, not code
    review).
  - **Limits:** ≤ $3 of app AI spend for the whole effort. The build runs tonight. **Code freeze at 12:00 on
    2026-12-09.** After that, rehearsal only.
  - **Cut order** (kept from the top; the bottom goes first): (1) ADR 0003 + `enforce_admins` + merge #14; (2) de-noise
    the gate + ADR; (3) re-baseline on v2; (4) seed demo metrics; (5) finish delimiting + one case per fix; (6) small
    items; (7) human time in the ledger; (8) grow the eval set to ≥ 50 cases (partial counts).

## Decisions so far

<!-- one line per resolved ticket: [title](issues/NN-slug.md): gist -->

- [How /review gets demo-able metrics without faking them](issues/03-demo-metrics-seed.md): a "PM activity" phase in
  `npm run seed`. Live Matcher; verdicts from the `group` answer key; 11 Statuses with written notes; one simulated
  timeline; a "Seeded demo data" notice. PM agreement stays honestly "too few" (rehearsed).

- [Facts for de-noising the eval gate: measured F1 spread and deterministic calls](issues/01-gate-noise-facts.md):
  replay F1 swings 0.750–1.000 across 16 CI runs (one split = 0.04–0.15 vs a −0.05 gate; same-input pairs disagree),
  `temperature` is unset and impossible on `claude-sonnet-5-5` (API 400s it, the installed AI SDK strips it, and T=0 was
  never deterministic), and a run costs about $0.25 measured ($0.57 worst case vs the $1 cap).
- [How the eval gate is de-noised](issues/02-denoise-gate.md): the replay gates on Wrong merges (precision −0.05) and on
  Missed matches beyond observed noise (≥ +3 Problems), not F1; no `temperature`, no averaging, no new baseline; ADR
  0004 plus a "never re-run a red eval to green" `CLAUDE.md` rule; Red build ticket, about $0.25.
- [The eval-set growth plan to ≥ 50 cases](issues/04-eval-growth-plan.md): 50 hand fixed cases (golden 10 / boundary 15
  / adversarial 15 / new `failure` kind 10) plus seeded Regression cases on top; replay stays 26; one flake-screen run;
  human skims the 13 new adversarial cases (recorded in `source`); case growth and the re-baseline in one PR
  (~$0.48/run).
- [Assemble the v2.1 spec and build tickets](issues/05-assemble-v21-spec.md): [spec](spec.md), eight [build
  tickets](issues/build/) and an [overnight runbook](build-runbook.md). Critical path B3 → B5 → B6 → skim → merge #14.
  New Problem-text tags (Customer-derived text). `enforce_admins` on `main` only. Eval call cap 60 → 120. $3 cap with
  $0.48 kept for #14.

## Not yet specified

Nothing left: the re-baseline timing and the delimiting details were settled in the assemble ticket. The way to the
destination is clear.

## Out of scope

- **Human line-by-line review of the Red-lane PRs** and amending the charter to match: the human chose to explain the
  gap verbally (Q7, charting).
- **Model routing, retrieval/rerank (ADR 0002), engineering context for Effort/Risk:** out of scope since v2, still out.
- **Interview prep docs and talking points** in `~/projects/metacto-interview-prep/`: updated separately.
