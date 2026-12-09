# 02: How the eval gate is de-noised

Type: grilling
Status: resolved
Blocked by: 01

## Question

Which de-noising approach does the gate adopt, and with what threshold? Options: `temperature: 0` for eval calls only;
the mean of N replays with a threshold calibrated from measured spread; or both. What exactly blocks a merge afterwards
(F1 drop size, per-case regressions, cost +%)? How is the PR #5 incident (the critical path parked ~40 min on noise)
recorded as a rail: an ADR, a `CLAUDE.md` incident rule, or both? What does the next re-baseline record, given this
changes the eval's own cost?

## Answer

Resolved 2026-12-08 (grilling with the human). Recorded in [ADR
0004](../../../docs/adr/0004-eval-replay-gates-on-wrong-merges.md), and two new glossary terms: **Wrong merge** and
**Missed match**.

1. **What the replay gates on:** it no longer gates on F1. It blocks when precision falls more than 0.05 below the
   baseline (a Wrong merge), and when the replay creates 3 or more Problems above the expected count (Missed matches
   beyond the observed +2 noise). F1 and recall are reported on every run but don't block. The fixed-case, must-case,
   injection and cost rules are unchanged. This costs $0 extra per run. `temperature: 0` was rejected (impossible on
   `claude-sonnet-5-5`), and so was averaging N replays (about $0.76/run, breaks the $1 cap, still about as noisy as the
   threshold).
2. **The rail:** ADR 0004, plus a new `CLAUDE.md` incident rule, added in the build ticket: "Never re-run a red eval to
   get green; investigate the breach. Reason: a gate people re-run until it passes stops being a gate (PR #5 parked the
   critical path ~40 min on noise)."
3. **Re-baselining:** none for this change. `baseline.json` already records precision (1.0) and `problemsCreated` (17 vs
   16). The single re-baseline happens after delimiting and the eval set grows (the assemble ticket).
4. **Lane:** Red build ticket: `evals/harness/gate.ts` and its tests, the report output showing the new rules, and the
   `CLAUDE.md` rule. One CI eval, about $0.25.
