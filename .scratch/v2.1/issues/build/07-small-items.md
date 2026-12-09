# B7: Small items: per-module model rationale and Node `engines`

**What to build:** Two small fixes the assessment found.

**Lane:** 🟢 Green (docs, `package.json`; no CI workflow edit)

**Blocked by:** Wave 0

**Status:** done ([#17](https://github.com/cjstock/featureful/pull/17))

- [ ] A one-line rationale for each AI module's model (Matcher, Evaluator, Brief writer, Decision note drafter; the
  retired Boundary note writer needs none), next to the model setting in `src/lib/config.ts` or in a short `docs/` note
  linked from it. Today every module uses `claude-sonnet-5-5`. Say why that is right for each, and when Haiku would be
  tried. Don't change any model.
- [ ] `package.json`: `engines.node` from `">=22"` to `">=26"`, to match CI (`node-version: 26`) and nvm.
- [ ] `npm run lint && npm run typecheck && npm test`. No eval run ($0).
