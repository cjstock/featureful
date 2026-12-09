# v2.1 build status (overnight run, 2026-12-08 21:22 → 2026-12-09)

Orchestrated per [build-runbook.md](build-runbook.md). Every PR is written by a Claude Opus 5.5 subagent (or the orchestrating agent), orchestrated by an agent, **not human-reviewed**. Agent `/code-review` passes are agent review, not human review.

## Tickets

| # | Ticket | Lane | Status | PR | Fix passes | AI spend |
|---|---|---|---|---|---|---|
| W0 | Planning PR | 🟢 | done | [#15](https://github.com/cjstock/featureful/pull/15) | — | $0 |
| B1 | Accept ADR 0003 + `enforce_admins` on `main` | 🟢 | done | [#16](https://github.com/cjstock/featureful/pull/16) | 0 | $0 |
| B2 | De-noise the eval gate | 🔴 | **needs-human**: eval can't run (invalid API key) | [#18](https://github.com/cjstock/featureful/pull/18) | 0 (agent review: no must-fix; 2 nits left) | $0 (1 call, rejected) |
| B3 | Finish delimiting | 🟡 | **needs-human**: eval can't run (invalid API key) | [#19](https://github.com/cjstock/featureful/pull/19) | 1 (pre-push: tag the Decision brief in the drafter + AI-written reasons) | $0 |
| B4 | PM activity phase in the seed | 🟡 | **needs-human**: eval can't run (invalid API key) | [#20](https://github.com/cjstock/featureful/pull/20) | 1 (pre-push: answer key follows the timeline) | $0 |
| B5 | Real seed run + demo DB copy | task | blocked: B3, B4 and a valid API key | — | — | — |
| B6 | Grow the eval set, `eval:pull`, re-baseline | 🟡 | **needs-human**: offline part done on branch [`build/06-grow-eval`](https://github.com/cjstock/featureful/tree/build/06-grow-eval) (no PR yet); the cost-cap decision, the key, then the live steps | — | — | $0 |
| B7 | Small items: model rationale, `engines` | 🟢 | done | [#17](https://github.com/cjstock/featureful/pull/17) | 0 | $0 |
| B8 | Human time in the ledger | 🟢 HITL | morning (the human) | — | — | $0 |

## Spend vs $3 cap

Hard cap $3; $0.48 reserved for PR #14's eval, so AI calls stop before any run that could push the total past **$2.52**.

| When | What | Cost |
|---|---|---|
| 2026-12-08 21:31 | B2 CI eval on #18: stopped on call 1, `invalid x-api-key` | $0.0000 |

**Total: $0.00.** No AI call has succeeded tonight.

**Projected for the morning** (measured v2 rates; the B6 numbers are from B6's offline estimate):

| Item | Planned | Now expected |
|---|---|---|
| B2 CI eval (#18) | $0.25 | ~$0.25 |
| B3 CI eval (#19) | $0.25 | ~$0.25 |
| **B4 CI eval (#20), not in the plan** (it touches `match-review.ts`, `intake/**`, `seed-data.ts`) | — | ~$0.25 |
| B5 seed | $0.40 | ~$0.23–0.30 (42–46 calls) |
| B6 flake screen | $0.20 | ~$0.20 |
| B6 local re-baseline + CI | $0.96 | ~$0.80–0.92 (~$0.40–0.46 per run) |
| #14 eval (reserve) | $0.48 | ~$0.46 |
| **Total** | **$2.55** | **≈ $2.45–2.63** |

⚠️ That sits **at or just over the runbook's $2.52 stop line** before #14's reserve is counted separately. The ticket's cut order drops "grow the eval set" first. If you want to stay under $2.52, the natural cut is B6's CI eval or its flake screen; your call. The $3 hard cap holds in every case.

## Process choice: review before the first push

Yellow/Red PRs that touch AI files each run a paid CI eval on every push. To keep each PR to one CI eval, the `/code-review` standards + spec pass (agent review) runs on the implementer's local diff **before** the first push, and fix passes land before the PR opens. Lint, typecheck and test must be green locally before any push.

## `enforce_admins`

- `main`: **on** since 2026-12-08 21:29 PST (after B1 merged). Confirmed: `enforce_admins.enabled = true`, required checks `checks` + `eval`, no required review.
- `v2`: unchanged (admin bypass kept).

## B5 metrics on `/review`

Not run yet.

## Needs the human

0. **🚨 The Anthropic API key is invalid. Every AI step is blocked until you fix it.** At 21:31 PR #18's CI eval stopped on its first call with `APICallError: invalid x-api-key` ($0 spent). The local `.env` key is rejected too: `GET /v1/models` returns HTTP 401, a free check with no tokens. So the key looks revoked or rotated. Changing secrets is outside my authority, so I changed nothing. **Fix:** create a key, set it in `.env` and in the repo secret (`gh secret set ANTHROPIC_API_KEY`). This blocks the evals on #18, #19 and B4, the B5 seed, B6, and **#14's eval**. With `enforce_admins` now on, #14 can't merge until its eval is green.
1. **B6 decision: the $1 per-run eval cap vs the grown set.** With 50 hand cases, the eval's *pre-run worst-case check* comes to **$1.08** (78 calls; about $1.26 with ~13 Regression cases). That's over the $1 cap, so `npm run eval` and the CI eval would **refuse to start**. Likely real cost is about $0.40–0.46 per run (v2 averaged $0.0051 per call; the worst case assumes every Matcher call uses all 1,000 output tokens). You set "$1 cost cap unchanged" in charting, so I didn't change it. Options:
   - (a) raise `EVAL_CAP.maxCostUsd` to $1.50. **My recommendation:** it's one line, and the during-run meter still stops any run at $1.50.
   - (b) cut hand cases until the worst case fits. About 31 fixed calls fit alongside the replay and ~13 Regression cases; follow the ticket's partial order.
   - (c) lower the Matcher's output-token cap. This also changes production; not recommended.
2. **B6 adversarial-case skim** (~10 min): [`b6-adversarial-skim.md`](https://github.com/cjstock/featureful/blob/build/06-grow-eval/.scratch/v2.1/b6-adversarial-skim.md) on branch `build/06-grow-eval`. Mark each row ✅/❌.
3. B8: your active minutes per phase.
4. Check #14's checks are green with `enforce_admins` on, then merge #14 before 12:00.

## Notes on scope choices

- **B6 offline part (branch `build/06-grow-eval`, change 0fce12d3):** 50 hand cases (golden 10, boundary 15, adversarial 15, failure 10). Golden and adversarial are `must`. A new `failure` kind; `EVAL_CAP` is 120 calls / $1; the cases and meter tests are updated; the 13 v2 cases' `source` is reworded from "hand-written" to "agent-drafted (v2)" (truthful: agents wrote them). The 3 second-order cases need B3 merged first. Not done: `eval:pull`, the flake screen and the re-baseline (they need the key, B5 and the cap decision). lint, typecheck and tests are green; no AI calls.

- **B7:** the model-rationale note (`docs/ai-models.md`) is linked from the README, not from `src/lib/config.ts`, and `package-lock.json`'s root `engines` still says `>=22`. Both of those files are AI files, and touching them would have cost an unbudgeted CI eval (~$0.25). `npm ci` works with the mismatch.
- **B1:** README and ADR 0002 "showed no gain" mentions were aligned to the accepted wording too.

## Next step (morning, in order)

Everything that doesn't need an AI call is done. The rest is one chain that starts with the key. Workspaces `../featureful-b02`, `-b03`, `-b04` and `-b06` are kept for these steps.

1. **Fix the key.** Create a key; put it in `.env` and run `gh secret set ANTHROPIC_API_KEY`. Check it for free: `curl -s -o /dev/null -w '%{http_code}' https://api.anthropic.com/v1/models -H "x-api-key: $KEY" -H "anthropic-version: 2023-06-01"` → `200`.
2. **#18 (B2):** `gh run rerun 48236601320 --failed` (the eval job). This isn't re-running a red eval to green: it never measured anything. If it's green, `gh pr merge 18 --squash --delete-branch`.
3. **#19 (B3):** in `../featureful-b03`: `jj git fetch && jj rebase -b @ -d v2@origin && jj git push -b build/03-finish-delimiting`. That runs the eval under B2's gate. Merge if green.
4. **#20 (B4):** the same in `../featureful-b04` with `build/04-seed-pm-activity`. Merge if green.
5. **B5:** `jj git fetch`, update the main working copy to `v2@origin`, `npm run seed` once (runs migrations), check `/review`, `cp data/featureful.db data/demo-2026-12-09.db`.
6. **B6:** decide the cap (Needs the human #1) and skim the 13 adversarial cases (#2). Then rebase `build/06-grow-eval` on `v2`, run `npm run eval:pull`, the flake screen and the re-baseline, open the PR, flip the approved `source` values, and merge.
7. **B8:** your minutes.
8. **#14:** bring it up to date with `v2`, wait for `checks` + `eval` green (`enforce_admins` is on), and merge **before 12:00**.

If time runs short, the cut order is B6 → B8 → B7 (done) → B3 → B4/B5 → the re-baseline → B2 → #14. Merging #14 needs only the key and a green eval on it.
