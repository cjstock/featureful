# B2: De-noise the eval gate

**What to build:** The replay stops gating on F1 and gates on Wrong merges and Missed matches beyond observed noise. Detail: [de-noise ticket](../02-denoise-gate.md), [ADR 0004](../../../../docs/adr/0004-eval-replay-gates-on-wrong-merges.md).

**Lane:** 🔴 Red (it changes a merge gate and adds a `CLAUDE.md` rule)

**Blocked by:** Wave 0

**Status:** needs-human ([#18](https://github.com/cjstock/featureful/pull/18)). The CI eval couldn't measure anything: the Anthropic key is rejected (`invalid x-api-key`, local `.env` too, HTTP 401). Agent review found no must-fix. Fix the key, re-run the eval job once, merge if green.

- [ ] `evals/harness/gate.ts`: the replay blocks when `precision < baseline.precision − 0.05` (a Wrong merge), and when `problemsCreated − expectedProblems ≥ 3` (Missed matches beyond the observed +2). F1 and recall are reported, never blocking.
- [ ] The fixed-case, `must`, regressed-case, injection and cost (+25%) rules are unchanged.
- [ ] TDD at the gate seam:
  - a precision drop of exactly 0.05 passes, and 0.06 blocks
  - +2 Problems passes, and +3 blocks
  - an F1 drop with precision held passes
  - the old F1 rule is gone
- [ ] The report (job summary and local) prints each replay rule with its threshold and value, and marks F1/recall "reported, not gating".
- [ ] `CLAUDE.md` incident rule, verbatim: "**Never re-run a red eval to get green; investigate the breach.** Reason: a gate people re-run until it passes stops being a gate (PR #5 parked the critical path ~40 min on noise)."
- [ ] No `temperature`, no averaging, no change to `baseline.json`.
- [ ] One CI eval (~$0.25). The PR shows the new report.
