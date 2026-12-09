# B1: Accept ADR 0003 and turn on `enforce_admins` on `main`

**What to build:** Rewrite ADR 0003 as the human's accepted decision, and make `checks` + `eval` bind the admin on
`main`. Detail: map Notes (standing decisions) and [the spec](../../spec.md).

**Lane:** 🟢 Green (docs). The protection change is a settings step the runbook authorises; it is not part of the PR.

**Blocked by:** Wave 0 (planning PR)

**Status:** done ([#16](https://github.com/cjstock/featureful/pull/16); `enforce_admins` on for `main` 2026-12-08 21:29)

- [ ] `docs/adr/0003-boundary-notes-on-ablation-evidence.md`: replace "Decided by rule overnight (2026-11-18); the human
  may overturn." with "Accepted by the human (2026-12-09)." Delete every other "may overturn" line.
- [ ] Reword the decision as "no evidence of benefit on these cases, at +31% cost; the ablation hit its ceiling". Arm
  (a), with no help at all, already scored 8/8 and 7/8, so the cases couldn't show a gain. Cost per Request: (c)
  $0.01086 vs (b) $0.00830. Don't claim "notes don't help". Retitle to match.
- [ ] Keep the numbers, the rule and "How to bring it back" unchanged.
- [ ] Settings step (orchestrator, after the PR merges): `gh api -X POST
  repos/cjstock/featureful/branches/main/protection/enforce_admins`. Confirm with `gh api
  repos/cjstock/featureful/branches/main/protection --jq .enforce_admins.enabled` → `true`. Leave required reviews off.
  Don't touch `v2`'s protection.
- [ ] No eval run (docs only, $0).
