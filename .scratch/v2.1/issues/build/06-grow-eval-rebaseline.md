# B6: Grow the eval set to ≥ 50, one `eval:pull` cycle, and the single re-baseline

**What to build:** The eval-growth plan, ending in the one re-baseline on v2. Detail: [eval-growth ticket](../04-eval-growth-plan.md) (it wins on any detail).

**Lane:** 🟡 Yellow (eval harness and golden set; baseline update)

**Blocked by:** B2, B3, B5

**Status:** done except the human's skim. Re-baselined 2026-12-08 22:57 ($0.4831; 49 of 51 cases pass; all 37 new cases agree with the flake screen). The 13 adversarial cases keep `source` "agent-drafted (v2.1)" until the human skims them. See [build-status.md](../../build-status.md).

- [ ] Add 37 hand cases to `evals/matcher/cases.ts`, for 50 in all:

  | Kind | Before | After |
  |---|---|---|
  | golden | 6 | 10 |
  | boundary | 5 | 15 |
  | adversarial | 2 | 15 |
  | failure (new kind) | 0 | 10 |

- [ ] Golden and adversarial are `must`.
- [ ] The 13 new adversarial cases cover role-play, tag-smuggling (a closing tag), look-alike `<`, multilingual injection, fake system notes / JSON answers, and 2–3 second-order cases (the injection sits in a Problem title or need; needs B3).
- [ ] `failure` cases: near-empty, a bug report or praise, a real need in another language, a need buried in rambling, and odd input against an empty Problem list. Each has a defined right answer.
- [ ] `source`: `"agent-drafted (v2.1)"` on every new case. The 13 adversarial ones change to `"agent-drafted, human-approved 2026-12-09"` only after the human skims them. Nothing claims the human wrote a case.
- [ ] `evals/harness/meter.ts`: `EVAL_CAP` = `{ maxCalls: 120, maxCostUsd: 1.5 }`, with a test asserting it. **Decided by the human, 2026-12-08 21:44** (option (a)): with 50 hand cases the pre-run worst case is ~$1.08 (~$1.26 with Regression cases), over the old $1 cap, while a likely run costs ~$0.40–0.46. The $3 effort cap and #14's $0.48 reserve are unchanged.
- [ ] `cases.test.ts` validates `kind` (including `failure`) and `source`, and checks for ≥ 50 hand cases.
- [ ] Run `npm run eval:pull` against the seeded `data/featureful.db` (B5) and commit `regression.json` with `source` `"seeded demo Match review (answer key)"`.
- [ ] Flake screen: one local run of the new cases (~$0.20). Any case that disagrees between the screen and the re-baseline run is rewritten or dropped. No coin flips are kept.
- [ ] Re-baseline: one local `npm run eval` (~$0.48) writes `evals/baseline.json`.
- [ ] The PR body explains:
  - the cost rise (~+130%: more cases, not a dearer prompt)
  - the call-cap change
  - the replay staying at 26 Requests, so ADR 0004's tolerance holds
- [ ] Generate a skim table (id, kind, Request, Problems shown, expected answer) for the 13 adversarial cases, linked from the PR.
- [ ] Park the PR `needs-human` for the skim. After approval, flip `source` in the same PR (no extra eval if only `source` changes before CI's final run), then merge.
- [ ] If time is short, follow the partial order (adversarial → failure → boundary → golden → `eval:pull`). Always re-baseline with whatever is ready.
