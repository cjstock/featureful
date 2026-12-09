# v2.1 build status (overnight run, 2026-12-08 21:22 → 2026-12-09)

## Handoff (laptop to desktop), 2026-12-08 21:53 PST

The overnight run moves to the human's desktop. A fresh orchestrator session resumes from the **remote** state alone; nothing exists only on the laptop.

- **`v2` head:** `0a1a9e01` (B4 #20) before this handoff PR; this PR lands on top of it.
- **Spend:** **$0.7693** of $3 (stop line $2.52; $0.48 reserved for #14). Detail under "Spend vs $3 cap".
- **`enforce_admins`:** on for `main` (since 21:29); `v2` unchanged (admin bypass kept; checks not strict).
- **The key:** fixed by the human at 21:43 and verified (`GET /v1/models` → 200). The desktop needs the same key in its own `.env`.
- **Background agents and watchers:** none running. All implementer and reviewer subagents finished and every CI watcher completed before the handoff. Nothing was started after the handoff instruction; **B5 was not run.**

| Ticket | State | Branch / PR | Done | Next step |
|---|---|---|---|---|
| W0, B1, B7 | merged | #15, #16, #17 | all | — |
| B2 | merged | #18 | eval PASS ($0.2518): precision 1.000, +1 Problem; the new gate is live | — |
| B4 | merged | #20 | eval PASS ($0.2486); dry run: 26 Requests → 16 Problems, 10 reviews, 11 decided | — |
| **B3** | **open, `needs-human`** | `build/03-finish-delimiting` @ `487b3841`, **#19** | everything; eval measured | **The human decides** (options in [the #19 comment](https://github.com/cjstock/featureful/pull/19#issuecomment-7541836346)). The eval blocked on **cost only**: $0.2689 is +28.7% over the *v1* baseline $0.2090 (limit +25%). The replay passed (precision 1.000, +1). B2 ran at +20.5% and B4 at +19.0% on the same stale baseline, so B3's tags add ~+7–8%. The options: (1) accept the cost and admin-merge to `v2` before B6's planned re-baseline; (2) drop `match_reason` and push once more (~$0.27, may still breach); (3) cut B3. **Don't re-run the eval.** |
| B5 | not started | — (task) | — | After B3 is resolved (merged or cut): from `v2@origin` with `.env`, run `npm run seed` **once** (~42–46 calls, ~$0.23–0.30), check `/review`, `cp data/featureful.db data/demo-2026-12-09.db`, record the metrics here. On the desktop, `data/` is whatever DB is there; the seed resets it. |
| B6 | branch pushed, **no PR** | `build/06-grow-eval` @ `84286c0d` (based on `v2` before B2/B4/#21) | offline part: 50 hand cases (10/15/15/10, `failure` kind), `EVAL_CAP` 120 calls / **$1.50** (the human, 21:44, recorded in ticket + spec + test), skim table `.scratch/v2.1/b6-adversarial-skim.md`, lint/typecheck/test green | Rebase onto `v2`. **Expect a conflict** in `.scratch/v2.1/issues/build/06-grow-eval-rebaseline.md` (`Status:` line from #21 vs the cap line); keep both. Then, after B5: `npm run eval:pull` (set `source` "seeded demo Match review (answer key)"), the flake screen (~$0.20), the re-baseline (~$0.46), open the PR (body explains the cost rise, the cap change and the replay staying at 26), park it `needs-human` for the skim, then flip `source` and merge. |
| B8 | morning (HITL) | — | — | Ask the human for minutes; never estimate them. |
| #14 | open | `v2` → `main` | — | After v2.1 lands: update with `v2`, `checks` + `eval` green (`enforce_admins` is on), the human merges before 12:00. |

**Projected remaining spend:** B5 ~$0.30 + B6 flake ~$0.20 + B6 re-baseline ~$0.46 + B6 CI ~$0.46 = ~$1.42, plus B3 option (2) if chosen (~$0.27). $0.77 + $1.42 = **~$2.19**, under the $2.52 line, with #14's $0.48 on top (~$2.67 of $3).


Orchestrated per [build-runbook.md](build-runbook.md). Every PR is written by a Claude Opus 5.5 subagent (or the orchestrating agent), orchestrated by an agent, **not human-reviewed**. Agent `/code-review` passes are agent review, not human review.

## Tickets

| # | Ticket | Lane | Status | PR | Fix passes | AI spend |
|---|---|---|---|---|---|---|
| W0 | Planning PR | 🟢 | done | [#15](https://github.com/cjstock/featureful/pull/15) | — | $0 |
| B1 | Accept ADR 0003 + `enforce_admins` on `main` | 🟢 | done | [#16](https://github.com/cjstock/featureful/pull/16) | 0 | $0 |
| B2 | De-noise the eval gate | 🔴 | done (eval PASS: precision 1.000, +1 Problem, F1 0.846 reported) | [#18](https://github.com/cjstock/featureful/pull/18) | 0 (agent review: no must-fix; 2 nits left) | $0.2518 |
| B3 | Finish delimiting | 🟡 | **needs-human**: eval FAIL on cost only (+28.7% vs the v1 baseline; limit +25%); not re-run | [#19](https://github.com/cjstock/featureful/pull/19) | 1 (pre-push: tag the Decision brief in the drafter + AI-written reasons) | $0.2689 |
| B4 | PM activity phase in the seed | 🟡 | done (eval PASS: precision 1.000, +1 Problem, cost +19.0%) | [#20](https://github.com/cjstock/featureful/pull/20) | 1 (pre-push: answer key follows the timeline) | $0.2486 |
| B5 | Real seed run + demo DB copy | task | blocked: B3, B4 and a valid API key | — | — | — |
| B6 | Grow the eval set, `eval:pull`, re-baseline | 🟡 | **needs-human**: offline part done on branch [`build/06-grow-eval`](https://github.com/cjstock/featureful/tree/build/06-grow-eval) (no PR yet); the cost-cap decision, the key, then the live steps | — | — | $0 |
| B7 | Small items: model rationale, `engines` | 🟢 | done | [#17](https://github.com/cjstock/featureful/pull/17) | 0 | $0 |
| B8 | Human time in the ledger | 🟢 HITL | morning (the human) | — | — | $0 |

## Spend vs $3 cap

Hard cap $3; $0.48 reserved for PR #14's eval, so AI calls stop before any run that could push the total past **$2.52**.

| When | What | Cost |
|---|---|---|
| 2026-12-08 21:31 | B2 CI eval on #18: stopped on call 1, `invalid x-api-key` | $0.0000 |
| 2026-12-08 ~21:49 | B2 CI eval on #18 after the key fix (PASS, 41 calls) | $0.2518 |
| 2026-12-08 21:51 | B3 CI eval on #19 (FAIL: cost +28.7%; replay rules pass) | $0.2689 |
| 2026-12-08 21:51 | B4 CI eval on #20 (PASS, 41 calls) | $0.2486 |

**Total: $0.7693** of $3 (stop line $2.52).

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

0. ~~The Anthropic API key is invalid~~ **Fixed by the human at 21:43** (new `.env` key, repo secret updated). The orchestrator confirmed it with `GET /v1/models` → 200 and resumed the critical path.
1. ~~B6 cost-cap decision~~ **Decided by the human at 21:44: option (a).** `EVAL_CAP` is now 120 calls / **$1.50**, recorded in B6's ticket, the spec and the meter test. The $3 effort cap and the $0.48 reserve for #14 are unchanged.
2. **B6 adversarial-case skim** (~10 min): [`b6-adversarial-skim.md`](https://github.com/cjstock/featureful/blob/build/06-grow-eval/.scratch/v2.1/b6-adversarial-skim.md) on branch `build/06-grow-eval`. Mark each row ✅/❌.
3. B8: your active minutes per phase.
4. Check #14's checks are green with `enforce_admins` on, then merge #14 before 12:00.

## Notes on scope choices

- **B6 offline part (branch `build/06-grow-eval`, change 0fce12d3):** 50 hand cases (golden 10, boundary 15, adversarial 15, failure 10). Golden and adversarial are `must`. A new `failure` kind; `EVAL_CAP` is 120 calls / $1; the cases and meter tests are updated; the 13 v2 cases' `source` is reworded from "hand-written" to "agent-drafted (v2)" (truthful: agents wrote them). The 3 second-order cases need B3 merged first. Not done: `eval:pull`, the flake screen and the re-baseline (they need the key, B5 and the cap decision). lint, typecheck and tests are green; no AI calls.

- **B7:** the model-rationale note (`docs/ai-models.md`) is linked from the README, not from `src/lib/config.ts`, and `package-lock.json`'s root `engines` still says `>=22`. Both of those files are AI files, and touching them would have cost an unbudgeted CI eval (~$0.25). `npm ci` works with the mismatch.
- **B1:** README and ADR 0002 "showed no gain" mentions were aligned to the accepted wording too.

## Next step

See **Handoff (laptop to desktop)** at the top. In order: the human decides #19 (B3, cost breach) → B5 real seed once → B6 (rebase, `eval:pull`, flake screen, re-baseline, PR, skim) → B8 → #14 merged before 12:00.
