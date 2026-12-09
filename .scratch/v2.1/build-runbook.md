# v2.1 build runbook (unattended overnight run, 2026-12-08 → 12-09)

You are the **orchestrator** for Featureful v2.1. The human is asleep until the morning. Read this whole file first,
then [`spec.md`](spec.md), `CLAUDE.md`, `docs/agents/delegation-charter.md`, and each build ticket in
[`issues/build/`](issues/build/) when its turn comes. The mechanics (workspaces, implementers, PRs, gates,
merge-or-park, logging) are the same as [`../v2/build-runbook.md`](../v2/build-runbook.md), "How to run each ticket".
Where this file differs, this file wins.

## Standing authority (granted by the human, 2026-12-08)

- **Merge PRs into `v2`** once every gate passes. Never push to `main` or merge into it. Don't open a PR against it,
  because PR #14 already exists. The human merges #14.
- **One settings change:** after B1's PR merges, turn on `enforce_admins` for **`main` only** (the commands are in B1).
  No other change to branch protection or secrets.
- **One real seed:** B5 runs `npm run seed` (no `--dry-run`) **once**, after B3 and B4 have merged. Never re-run it to
  "fix" numbers. If it fails, park B5 with the error.
- **Hard spend cap: $3** of Anthropic API spend for the whole effort (CI evals, local evals, the seed). Agents' own
  Claude Code usage doesn't count. The planned spend:

  | Item | Cost |
  |---|---|
  | B2 CI eval | $0.25 |
  | B3 CI eval | $0.25 |
  | Seed | $0.40 |
  | Flake screen | $0.20 |
  | B6 local + CI | $0.96 |
  | #14 eval, the human's | $0.48 |
  | **Total** | **≈ $2.55** |

  Keep $0.48 in reserve for #14's eval. **Before any run that could push the total past $2.52, stop making AI calls**,
  finish what doesn't need them, and write the report.
- **Never re-run a red eval to get green.** Investigate the breach. If the cause isn't obvious, park the PR
  `needs-human`.
- **No human-review claims.** Red- and Yellow-lane PRs get the `/code-review` standards + spec pass, as in v2. PR bodies
  say "written by a Claude Opus 5.5 subagent, orchestrated by an agent, not human-reviewed". Never write a review
  comment as the human.
- **Code freeze: 12:00 on 2026-12-09.** Nothing merges into `v2` after it.

## Order

1. **Wave 0:** the planning PR (Green). It lands `.scratch/v2.1/`, `docs/adr/0004-…`, `GLOSSARY.md` and `prompts.txt`.
   It's opened by the human's session, or by you if it's still open. Merge it before creating any workspace.
2. **Wave 1, at most 3 in parallel:** B3 and B4 first (critical path), then B2. B1 and B7 are docs-only, so fit them in
   between.
3. **B5:** once B3 and B4 have merged.
4. **B6:** once B2, B3 and B5 are done. Open the PR, then **park it `needs-human`** for the adversarial-case skim. Don't
   flip `source` yourself.
5. **B8:** the human, in the morning.

**Critical path:** B3 → B5 → B6 → the human's skim → B6 merges → B8 → the human merges #14 (by ~11:30).

If a ticket is parked, carry on with anything not blocked by it. If B3 is parked, B5 still waits on it, since the demo
must reflect the shipped prompt. Flag in the report that B6's second-order cases are at risk.

## Report

Keep **`.scratch/v2.1/build-status.md`** current after every merge, park or settings change, in the v2 format:

- the ticket table
- running spend vs $3
- the `enforce_admins` state
- B5's metrics as seen on `/review`
- what needs the human (the B6 skim table link, B8, merging #14, parked PRs)
- the exact next step

Log orchestration steps to `prompts.txt` as `(orchestration)` lines.

## Morning, for the human

1. Read `build-status.md`.
2. Skim the 13 adversarial cases (~10 min) and approve or reject them. B6 then flips `source` and merges.
3. Give your minutes for B8.
4. Check #14's checks are green with `enforce_admins` on, then merge it before 12:00.
