# B5: Real seed run and demo DB copy

**What to do:** Run the real seed once, so the demo DB has seeded PM activity and the local DB is current on migrations. A task: no PR.

**Lane:** task (orchestrator, authorised once by the runbook)

**Blocked by:** B3, B4 (both merged, so the demo reflects the shipped Matcher prompt)

**Status:** done (2026-12-08 22:41, one run, $0.2826). The metrics are in [build-status.md](../../build-status.md). "Regression cases" shows 0 of 0: the one Move was reviewed outside the 30-day window.

- [ ] `jj git fetch`, then work from `v2@origin` in the main working copy's environment (with `.env`, never staged).
- [ ] Check the spend total: the seed estimate (~$0.40, at most $1 by the seed cap) must fit under $3.
- [ ] `npm run seed` against `data/featureful.db` (it runs migrations 0002+ first). Record its `ai_calls` cost sum.
- [ ] Check `/review`. These show numbers:
  - Escalation rate
  - Cost per Request
  - time to decision (n = 11)
  - Regression cases marked
  - the "Seeded demo data" notice

  PM agreement shows "too few". Record what Escalation agreement shows.
- [ ] `cp data/featureful.db data/demo-2026-12-09.db` (rehearsal restores). Both are gitignored; confirm with `jj st`.
- [ ] Record in `build-status.md`: cost, counts of Confirm/Move/Split, and the metrics seen.
