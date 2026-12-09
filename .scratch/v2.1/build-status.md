# v2.1 build status (overnight run, 2026-12-08 21:22 → 2026-12-09)

## Finish run, 2026-12-08 23:00 PST onward (this replaces "Desktop run" below)

The human added $10 of API credit at ~22:55 and said to finish without them. I read that as **option A** and as approval
to pass the $3 cap.

- **B6 re-baseline done** (22:57, $0.4831, 79 calls): replay precision 1.000, +1 Problem (17 of 16), F1 0.846, injection
  check PASS. **49 of 51 cases pass.** The two that fail are not `must`: `boundary-scale-recipe-cup` (a v2 case that
  also failed in the old baseline) and `regression-decision-6` (a real Matcher miss, kept on purpose). **All 37 new
  cases agree with the flake screen**, so none was rewritten or dropped. `evals/baseline.json` is committed in B6's
  change.
- **B6's PR** carries the cases, the baseline and this status in one merge into `v2`, so #14's eval runs once. Its CI
  eval result, the merge and #14's eval result are written as **comments on that PR and on #14**, not here, because
  another push or merge would fire another paid eval.
- **Spend: $3.2276** before B6's CI eval (~$0.48) and #14's eval (~$0.48): **~$4.19 expected in all.**

**Still yours (I did not do these):**

1. **The adversarial skim.** The 13 cases merged with `source` "agent-drafted (v2.1)". Nothing claims you approved them.
   If you skim them ([`b6-adversarial-skim.md`](b6-adversarial-skim.md)) and want the `source` flipped, that is a change
   under `evals/`, so it costs one PR eval and one #14 eval (~$0.96). Saying "agent-drafted, skimmed by me on the day"
   out loud costs nothing.
2. **B8:** your minutes per phase.
3. **Merge #14 before 12:00**, once `checks` and `eval` are green.

## Desktop run, stopped 2026-12-08 23:00 PST: out of API credit and over the $2.52 stop line

**No AI call can run, and none should until you decide.** Two things happened:

1. **The Anthropic account ran out of credit** at 22:47, 28 calls into B6's re-baseline (`Your credit balance is too
   low`). No baseline was written. Billing is outside my authority.
2. **Real spend is $2.74, not $1.46.** Nobody was counting PR #14's eval: **every merge into `v2` re-runs it** (#14's
   diff against `main` always includes AI files). Five of those runs succeeded tonight for **$1.2837**. That passes the
   runbook's $2.52 stop line, so I stopped AI calls and did only offline work. $0.26 is left under the $3 hard cap,
   which is less than one eval run.

**What I did on the desktop (in order):**

- Rebased `build/06-grow-eval` onto `v2` (no conflict). lint, typecheck and 424 tests are green.
- **#19 (B3) merged** into `v2` (`e2553e7c`) on your decision at ~22:45 (option 1: accept the cost; the eval was not
  re-run).
- **B5 done:** `npm run seed` ran once ($0.2826, 43 calls). Results are under "B5 metrics on `/review`". The demo copy
  is `data/demo-2026-12-09.db` on the desktop (gitignored).
- **B6 `eval:pull`:** 1 Regression case pulled, `source` "seeded demo Match review (answer key)".
- **B6 flake screen:** 37 of 37 new hand cases passed, including the 3 second-order ones ($0.2167, 38 calls). The
  Regression case fails, as it should: it records a real Matcher miss and is not a `must`.
- **B6 re-baseline: not done.** It stopped on credit after 28 calls ($0.1922). That is an account failure, not a red
  gate.
- **Nothing more was merged into `v2`,** because each merge fires #14's eval. This status, the log and B6's work are all
  on branch `build/06-grow-eval` (two commits, **no PR**: opening one fires a paid eval).

**#14 is red right now.** Its eval on `e2553e7c` failed on cost ($0.2781, same B3 breach against the v1 baseline). It
goes green only after a new baseline lands on `v2`.

**You decide, in the morning (I recommend option A):**

- **A. Finish B6**
  - What: Add credit. Run the re-baseline (`npm run eval -- --write-baseline` on `build/06-grow-eval`, ~$0.46), open the
    PR (CI eval ~$0.46), skim, merge (#14 eval ~$0.46).
  - Extra spend: ~$1.38
  - Total: ~$4.12
- **B. Cut B6's growth**
  - What: Add credit. Re-baseline the 13-case set on `v2` (~$0.28), PR (~$0.28), merge (#14 eval ~$0.28). The 37 cases
    stay on the branch, unmerged.
  - Extra spend: ~$0.84
  - Total: ~$3.58
- **C. Ship v2 without v2.1's gate green**
  - What: Don't merge #14 (it stays red), or turn `enforce_admins` off for `main`. Demo from the desktop's seeded DB.
  - Extra spend: $0
  - Total: $2.74

Every option that gets #14 green breaks the $3 cap, so the cap is your call too. Whichever you pick, **land everything
in one merge into `v2`** so #14's eval runs once.

**Morning steps for option A:**

1. Add credit to the Anthropic account. Free check: `GET /v1/models` only proves the key, not the balance.
2. On the desktop, in `~/projects/featureful`: `jj new build/06-grow-eval`, then `npm run eval -- --write-baseline`. The
   gate will say FAIL on cost against the old baseline (more cases); the baseline is still written. Compare its case
   results with the flake screen ([`b6-flake-screen.json`](b6-flake-screen.json)): any case that disagrees is rewritten
   or dropped.
3. Skim the 13 adversarial cases in [`b6-adversarial-skim.md`](b6-adversarial-skim.md). Flip their `source` to
   "agent-drafted, human-approved 2026-12-09" before the first push.
4. Push, open the PR against `v2` (the body explains the cost rise, the cap change and the replay staying at 26). One CI
   eval. Merge.
5. Give your B8 minutes.
6. Update #14, wait for `checks` + `eval` green, merge before 12:00.

**Suggested incident rule for `CLAUDE.md`:** count the eval on the open `v2` → `main` PR in every spend plan, because
each merge into `v2` re-runs it.

## Handoff (laptop to desktop), 2026-12-08 21:53 PST

The overnight run moves to the human's desktop. A fresh orchestrator session resumes from the **remote** state alone;
nothing exists only on the laptop.

- **`v2` head:** `0a1a9e01` (B4 #20) before this handoff PR; this PR lands on top of it.
- **Spend:** **$0.7693** of $3 (stop line $2.52; $0.48 reserved for #14). Detail under "Spend vs $3 cap".
- **`enforce_admins`:** on for `main` (since 21:29); `v2` unchanged (admin bypass kept; checks not strict).
- **The key:** fixed by the human at 21:43 and verified (`GET /v1/models` → 200). The desktop needs the same key in its
  own `.env`.
- **Background agents and watchers:** none running. All implementer and reviewer subagents finished and every CI watcher
  completed before the handoff. Nothing was started after the handoff instruction; **B5 was not run.**

- **W0, B1, B7**
  - State: merged
  - Branch / PR: #15, #16, #17
  - Done: all
  - Next step: —
- **B2**
  - State: merged
  - Branch / PR: #18
  - Done: eval PASS ($0.2518): precision 1.000, +1 Problem; the new gate is live
  - Next step: —
- **B4**
  - State: merged
  - Branch / PR: #20
  - Done: eval PASS ($0.2486); dry run: 26 Requests → 16 Problems, 10 reviews, 11 decided
  - Next step: —
- **B3**
  - State: **open, `needs-human`**
  - Branch / PR: `build/03-finish-delimiting` @ `487b3841`, **#19**
  - Done: everything; eval measured
  - Next step: **The human decides** (options in [the #19
    comment](https://github.com/cjstock/featureful/pull/19#issuecomment-7541836346)). The eval blocked on **cost only**:
    $0.2689 is +28.7% over the *v1* baseline $0.2090 (limit +25%). The replay passed (precision 1.000, +1). B2 ran at
    +20.5% and B4 at +19.0% on the same stale baseline, so B3's tags add ~+7–8%. The options: (1) accept the cost and
    admin-merge to `v2` before B6's planned re-baseline; (2) drop `match_reason` and push once more (~$0.27, may still
    breach); (3) cut B3. **Don't re-run the eval.**
- **B5**
  - State: not started
  - Branch / PR: — (task)
  - Done: —
  - Next step: After B3 is resolved (merged or cut): from `v2@origin` with `.env`, run `npm run seed` **once** (~42–46
    calls, ~$0.23–0.30), check `/review`, `cp data/featureful.db data/demo-2026-12-09.db`, record the metrics here. On
    the desktop, `data/` is whatever DB is there; the seed resets it.
- **B6**
  - State: branch pushed, **no PR**
  - Branch / PR: `build/06-grow-eval` @ `84286c0d` (based on `v2` before B2/B4/#21)
  - Done: offline part: 50 hand cases (10/15/15/10, `failure` kind), `EVAL_CAP` 120 calls / **$1.50** (the human, 21:44,
    recorded in ticket + spec + test), skim table `.scratch/v2.1/b6-adversarial-skim.md`, lint/typecheck/test green
  - Next step: Rebase onto `v2`. **Expect a conflict** in `.scratch/v2.1/issues/build/06-grow-eval-rebaseline.md`
    (`Status:` line from #21 vs the cap line); keep both. Then, after B5: `npm run eval:pull` (set `source` "seeded demo
    Match review (answer key)"), the flake screen (~$0.20), the re-baseline (~$0.46), open the PR (body explains the
    cost rise, the cap change and the replay staying at 26), park it `needs-human` for the skim, then flip `source` and
    merge.
- **B8**
  - State: morning (HITL)
  - Branch / PR: —
  - Done: —
  - Next step: Ask the human for minutes; never estimate them.
- **#14**
  - State: open
  - Branch / PR: `v2` → `main`
  - Done: —
  - Next step: After v2.1 lands: update with `v2`, `checks` + `eval` green (`enforce_admins` is on), the human merges
    before 12:00.

**Projected remaining spend:** B5 ~$0.30 + B6 flake ~$0.20 + B6 re-baseline ~$0.46 + B6 CI ~$0.46 = ~$1.42, plus B3
option (2) if chosen (~$0.27). $0.77 + $1.42 = **~$2.19**, under the $2.52 line, with #14's $0.48 on top (~$2.67 of $3).


Orchestrated per [build-runbook.md](build-runbook.md). Every PR is written by a Claude Opus 5.5 subagent (or the
orchestrating agent), orchestrated by an agent, **not human-reviewed**. Agent `/code-review` passes are agent review,
not human review.

## Tickets

- **W0**
  - Ticket: Planning PR
  - Lane: 🟢
  - Status: done
  - PR: [#15](https://github.com/cjstock/featureful/pull/15)
  - Fix passes: —
  - AI spend: $0
- **B1**
  - Ticket: Accept ADR 0003 + `enforce_admins` on `main`
  - Lane: 🟢
  - Status: done
  - PR: [#16](https://github.com/cjstock/featureful/pull/16)
  - Fix passes: 0
  - AI spend: $0
- **B2**
  - Ticket: De-noise the eval gate
  - Lane: 🔴
  - Status: done (eval PASS: precision 1.000, +1 Problem, F1 0.846 reported)
  - PR: [#18](https://github.com/cjstock/featureful/pull/18)
  - Fix passes: 0 (agent review: no must-fix; 2 nits left)
  - AI spend: $0.2518
- **B3**
  - Ticket: Finish delimiting
  - Lane: 🟡
  - Status: done: merged on the human's decision (accept the cost; eval FAIL on cost only, +28.7% vs the v1 baseline,
    not re-run)
  - PR: [#19](https://github.com/cjstock/featureful/pull/19)
  - Fix passes: 1 (pre-push: tag the Decision brief in the drafter + AI-written reasons)
  - AI spend: $0.2689
- **B4**
  - Ticket: PM activity phase in the seed
  - Lane: 🟡
  - Status: done (eval PASS: precision 1.000, +1 Problem, cost +19.0%)
  - PR: [#20](https://github.com/cjstock/featureful/pull/20)
  - Fix passes: 1 (pre-push: answer key follows the timeline)
  - AI spend: $0.2486
- **B5**
  - Ticket: Real seed run + demo DB copy
  - Lane: task
  - Status: done (one run, 43 calls)
  - PR: —
  - Fix passes: —
  - AI spend: $0.2826
- **B6**
  - Ticket: Grow the eval set, `eval:pull`, re-baseline
  - Lane: 🟡
  - Status: **needs-human**: cases, `eval:pull` and the flake screen are done on branch
    [`build/06-grow-eval`](https://github.com/cjstock/featureful/tree/build/06-grow-eval) (no PR); the re-baseline
    stopped on API credit; needs credit, the cap decision and the skim
  - PR: —
  - Fix passes: —
  - AI spend: $0.4089
- **B7**
  - Ticket: Small items: model rationale, `engines`
  - Lane: 🟢
  - Status: done
  - PR: [#17](https://github.com/cjstock/featureful/pull/17)
  - Fix passes: 0
  - AI spend: $0
- **B8**
  - Ticket: Human time in the ledger
  - Lane: 🟢 HITL
  - Status: morning (the human)
  - PR: —
  - Fix passes: —
  - AI spend: $0

## Spend vs $3 cap

Hard cap $3; $0.48 reserved for PR #14's eval, so AI calls stop before any run that could push the total past **$2.52**.

| When | What | Cost |
|---|---|---|
| 2026-12-08 21:31 | B2 CI eval on #18: stopped on call 1, `invalid x-api-key` | $0.0000 |
| 2026-12-08 ~21:49 | B2 CI eval on #18 after the key fix (PASS, 41 calls) | $0.2518 |
| 2026-12-08 21:51 | B3 CI eval on #19 (FAIL: cost +28.7%; replay rules pass) | $0.2689 |
| 2026-12-08 21:51 | B4 CI eval on #20 (PASS, 41 calls) | $0.2486 |
| 2026-12-08 21:45–21:54 | **#14's eval, re-run by 4 merges into `v2`** (#21, #18, #20, #22; all PASS) | $1.0056 |
| 2026-12-08 22:41 | #14's eval after #19 merged (FAIL on cost, the B3 breach) | $0.2781 |
| 2026-12-08 22:41 | B5 seed (43 calls) | $0.2826 |
| 2026-12-08 22:44 | B6 flake screen (38 calls) | $0.2167 |
| 2026-12-08 22:47 | B6 re-baseline, stopped on API credit after 28 calls | $0.1922 |
| 2026-12-08 22:57 | B6 re-baseline after the human added credit (79 calls) | $0.4831 |

**Total: $3.2276**, past the $3 cap with the human's go-ahead (22:55). B6's CI eval and #14's eval come on top (~$0.48
each). The projection below is out of date; see "Desktop run" at the top.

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

⚠️ That sits **at or just over the runbook's $2.52 stop line** before #14's reserve is counted separately. The ticket's
cut order drops "grow the eval set" first. If you want to stay under $2.52, the natural cut is B6's CI eval or its flake
screen; your call. The $3 hard cap holds in every case.

## Process choice: review before the first push

Yellow/Red PRs that touch AI files each run a paid CI eval on every push. To keep each PR to one CI eval, the
`/code-review` standards + spec pass (agent review) runs on the implementer's local diff **before** the first push, and
fix passes land before the PR opens. Lint, typecheck and test must be green locally before any push.

## `enforce_admins`

- `main`: **on** since 2026-12-08 21:29 PST (after B1 merged). Confirmed: `enforce_admins.enabled = true`, required
  checks `checks` + `eval`, no required review.
- `v2`: unchanged (admin bypass kept).

## B5 metrics on `/review`

One real seed run, 2026-12-08 22:41, from `v2` at `e2553e7c` (B3 and B4 merged): **26 Requests → 17 Problems** (the
answer key has 16). **6 Match reviews: 5 Confirm, 1 Move, 0 Split.** 11 Problems decided. 43 of 60 AI calls,
**$0.2826**. Seen on `/review` as Sam:

| Metric | Shows |
|---|---|
| "Seeded demo data" notice | shown |
| Escalation rate | 17% (2 of 12, last 7 days) |
| Cost per Request | $0.014 (n = 12) |
| Time to decision | 15.0 days median (n = 11) |
| Decision notes | 100% (11 of 11) |
| PM agreement rate | n = 5, too few (as planned) |
| Escalation agreement | n = 1, too few |
| **Regression cases** | **"0 marked of 0"**, not a number |

⚠️ **Regression cases shows 0 of 0.** The one Move is marked as a Regression case, but the simulated timeline put its
review on 2026-10-29, outside the metric's 30-day window. The ticket expected a number here. I didn't re-run the seed
(one run only). The live Matcher also made 6 reviews, where the dry run made 10, so fewer Moves and Splits exist to
mark. The inbox shows 20 open decisions, all "Not escalated".

## Needs the human

0. ~~The Anthropic API key is invalid~~ **Fixed by the human at 21:43** (new `.env` key, repo secret updated). The
   orchestrator confirmed it with `GET /v1/models` → 200 and resumed the critical path.
1. ~~B6 cost-cap decision~~ **Decided by the human at 21:44: option (a).** `EVAL_CAP` is now 120 calls / **$1.50**,
   recorded in B6's ticket, the spec and the meter test. The $3 effort cap and the $0.48 reserve for #14 are unchanged.
2. **B6 adversarial-case skim** (~10 min):
   [`b6-adversarial-skim.md`](https://github.com/cjstock/featureful/blob/build/06-grow-eval/.scratch/v2.1/b6-adversarial-skim.md)
   on branch `build/06-grow-eval`. Mark each row ✅/❌.
3. B8: your active minutes per phase.
4. Check #14's checks are green with `enforce_admins` on, then merge #14 before 12:00.

## Notes on scope choices

- **B6 offline part (branch `build/06-grow-eval`, change 0fce12d3):** 50 hand cases (golden 10, boundary 15, adversarial
  15, failure 10). Golden and adversarial are `must`. A new `failure` kind; `EVAL_CAP` is 120 calls / $1; the cases and
  meter tests are updated; the 13 v2 cases' `source` is reworded from "hand-written" to "agent-drafted (v2)" (truthful:
  agents wrote them). The 3 second-order cases need B3 merged first. Not done: `eval:pull`, the flake screen and the
  re-baseline (they need the key, B5 and the cap decision). lint, typecheck and tests are green; no AI calls.

- **B7:** the model-rationale note (`docs/ai-models.md`) is linked from the README, not from `src/lib/config.ts`, and
  `package-lock.json`'s root `engines` still says `>=22`. Both of those files are AI files, and touching them would have
  cost an unbudgeted CI eval (~$0.25). `npm ci` works with the mismatch.
- **B1:** README and ADR 0002 "showed no gain" mentions were aligned to the accepted wording too.

## Next step

See **Desktop run** at the top; it replaces the handoff's next steps. The older order was: In order: the human decides
#19 (B3, cost breach) → B5 real seed once → B6 (rebase, `eval:pull`, flake screen, re-baseline, PR, skim) → B8 → #14
merged before 12:00.
