# B4: "PM activity" phase in `npm run seed`

**What to build:** The seed drives real Match reviews and Status changes on one simulated timeline, so `/review` has honest numbers. Detail: [demo-metrics ticket](../03-demo-metrics-seed.md) (it wins on any detail).

**Lane:** 🟡 Yellow (metrics, Match review logic; seed text is Green)

**Blocked by:** Wave 0

**Status:** needs-human ([#20](https://github.com/cjstock/featureful/pull/20)). Blocked on the invalid API key. It touches AI files, so it needs one CI eval (not in the original spend plan).

- [ ] Re-spread the back-dating: ~12 of the 27 Requests fall in the last 7 days, and the rest go back to 58 days.
- [ ] After intake, Sam (PM) reviews every Escalated decision, no Auto-accepted ones, through the real Match review action with an injected `now`. The verdict comes from the `group` answer key:
  - **Confirm:** the Matcher's pick is the group's Problem.
  - **Move:** the group's Problem exists, but the Matcher picked another.
  - **Split:** the group has no Problem yet.
- [ ] Move/Split carry a written note, with the Regression flag left on.
- [ ] 11 Problems are decided through `changeStatus(db, id, input, now)` (4 Planned, 2 In progress, 2 Shipped, 3 Declined), each with a hand-written Decision note in `scripts/seed-data.ts`. No AI-drafted notes.
- [ ] Nothing writes metrics, Statuses or `first_decided_at` directly.
- [ ] `/review` shows a "Seeded demo data" notice when `ai_calls` has a row with source `seed`. No schema change.
- [ ] The live Matcher runs under the seed meter (source `seed`, cap 60 calls/$1). `--dry-run` uses the offline stand-in and covers the phase in tests.
- [ ] New seam: move the seed's work behind `seedDemo(db, { model, now })`; the script is a thin wrapper (live model, or offline on `--dry-run`).
- [ ] TDD through `seedDemo` with the offline model and a fixed `now`, checked via the `/review` metrics functions: Escalation rate and Cost per Request n ≥ 10, time to decision n = 11, Regression cases marked, PM agreement "too few", the notice condition; reviews = escalations, verdicts follow the key, the timeline spread holds.
- [ ] **Never run the real seed in this ticket** (that's B5). No eval run is expected unless AI files change.
