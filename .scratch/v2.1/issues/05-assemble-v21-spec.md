# 05: Assemble the v2.1 spec and build tickets

Type: grilling
Status: resolved
Blocked by: 02, 03, 04

## Question

Assemble `.scratch/v2.1/spec.md` and laned build tickets in `.scratch/v2.1/issues/build/` from the standing decisions
and tickets 01–04, in the map's cut order and inside the 12:00 freeze. Settle the remaining fog: when the baseline is
re-recorded, the delimiting details, and the order of the ADR 0003 / `enforce_admins` / merge-#14 steps. Which tickets
run in parallel, and what is the critical path?

Inputs from the eval-growth ticket: the re-baseline rides in the case-growth PR; tag AI-written Problem titles/needs as
Customer-derived text for the Matcher (second-order adversarial cases depend on it); budget one flake-screen run
(~$0.20) and ~$0.48 per eval run after growth.

## Answer

Resolved 2026-12-08 (grilling with the human, two rounds, all recommendations accepted). The answer is the [v2.1
spec](../spec.md), eight [build tickets](build/) and the [overnight runbook](../build-runbook.md). New glossary term:
**Customer-derived text**.

1. **Planning lands first:** a Green Wave-0 PR to `v2` with `.scratch/v2.1/`, ADR 0004 and the glossary, before any
   build workspace is created.
2. **Build tickets:**
   - B1: ADR 0003 + `enforce_admins` 🟢
   - B2: de-noise the gate 🔴
   - B3: finish delimiting 🟡
   - B4: the seed's PM activity phase 🟡
   - B5: the real seed run (task)
   - B6: grow the eval set + `eval:pull` + **the single re-baseline** 🟡
   - B7: small items 🟢
   - B8: human time in the ledger 🟢 (HITL)

   B6 always re-baselines with whatever cases are ready, so cut 3 survives a cut to 8.
3. **Order and critical path:** B2, B3 and B4 run in parallel (B1 and B7 fit alongside), then B5 after B3 and B4, then
   B6. Critical path: **B3 → B5 → B6 → skim → merge #14**.
4. **Delimiting:**
   - new tags `problem_title` and `problem_need`, wrapped in the Matcher, Evaluator, Brief and Decision-note prompts
   - the Brief and Decision note delimit Evidence and carry the rule
   - the rule now reads "written by Customers, or by AI from Customer text"
   - "one case per fix" = prompt unit tests for the Brief and Decision note, plus the second-order Matcher cases in B6
5. **Governance:**
   - ADR 0003 is reworded in B1 tonight
   - the orchestrator turns on `enforce_admins` for **`main` only** tonight; `v2` keeps admin bypass
   - the human merges #14 in the morning, by ~11:30
6. **Skim timing:** B6 parks `needs-human` overnight. The human skims in the morning, then `source` flips and B6 merges
   (no second eval run).
7. **Run mode:** an unattended orchestrator with authority to merge into `v2`, set `enforce_admins` on `main`, and run
   the real seed once. Hard cap $3, with $0.48 reserved for #14's eval (estimate ≈ $2.55).
8. **CI Node:** `engines.node` becomes `">=26"`.
9. **Human time (B8):** a morning HITL step. The human gives the minutes, and the agent never estimates them.
10. **Eval call cap (found while drafting):** `EVAL_CAP.maxCalls` was 60, below a grown run's ~89 calls. It rises to
    **120**, and `$1` stays. Done in B6, with a test.
