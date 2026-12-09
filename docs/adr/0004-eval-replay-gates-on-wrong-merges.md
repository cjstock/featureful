# The eval replay gates on Wrong merges, not F1

**Accepted (2026-12-08).** This amends the gate decided in the v2 ticket [Matcher eval harness and release
gate](../../.scratch/v2/issues/03-matcher-eval-harness.md) ("F1 −0.05"). The seed replay no longer gates on grouping F1.
It blocks on Wrong merges (pairwise precision more than 0.05 below the baseline) and on Missed matches beyond the
observed noise (the replay creating 3 or more Problems above the expected count). F1 and recall are still reported on
every run, but they no longer block.

## Why

Across 16 CI eval runs on PRs #3–#14, replay F1 ranged 0.750–1.000 (stdev 0.076). Runs with the same Matcher inputs
disagreed by up to 0.15, against a 0.05 threshold. All of that movement was Missed matches: precision was 1.000 in every
run, and the replay created 16, 17 or 18 Problems for 16 expected. On PR #5 the critical path was parked for about 40
minutes on a gate failure that turned out to be this noise. Facts and citations: `docs/research/gate-noise-facts.md` on
branch `research/gate-noise-facts` (commit `86aac52d`, never merged).

The two errors don't cost the same. A Wrong merge inflates a Problem's Demand and hides a need, and nothing downstream
catches it reliably. A Missed match leaves a duplicate Problem that a near-miss Escalation and a PM Move already handle.
So the gate blocks hard on the expensive error and tolerates the cheap one up to what noise alone has produced.

## Considered options

- **`temperature: 0` for eval calls:** rejected because it's impossible. `claude-sonnet-5-5` rejects sampling
  parameters, the installed `@ai-sdk/anthropic` strips `temperature` for it, and temperature 0 was never fully
  deterministic anyway.
- **The mean of N replays with a calibrated threshold:** rejected. Three replays cost about $0.76 a run, a single run's
  worst case breaks the $1 cap, and the stdev of a 3-run mean (about 0.044) is still about the size of the threshold.
- **Gate only on the fixed cases:** rejected. It throws away the only end-to-end grouping signal, and with it the
  Wrong-merge check.

## Consequences

- No new paid run is needed: `evals/baseline.json` already records precision and `problemsCreated`.
- A Missed-match regression smaller than +3 Problems passes the gate. Recall is still reported on every run, so the PR
  author can see it, and a near-miss Escalation catches the duplicate in production.
- The tolerance comes from only 16 runs. Revisit it when the replay grows or the model changes.
- A red eval is investigated, never re-run until it goes green (the `CLAUDE.md` incident rule that comes with this
  change).
