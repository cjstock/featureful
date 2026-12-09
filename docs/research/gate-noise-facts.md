# Facts: Matcher eval gate noise, temperature, and cost per run

Research for `.scratch/v2.1/issues/01-gate-noise-facts.md` (v2.1 map). Facts only, no recommendations.
Gathered 2026-12-08 against `v2` at `db9891f141b9`. No API calls were made: every number below
comes from CI logs, files in the repo, installed packages, or Anthropic's public docs.

Runs are cited by their GitHub Actions URL, `https://github.com/cjstock/featureful/actions/runs/<id>`,
in the `eval` job's `npm run eval` step. CI times are UTC; `.scratch/v2/build-status.md` uses local time (UTC−8).

## 1. Measured replay F1 and cost

### Every recorded eval run

CI ran the live eval on 16 of the 25 CI runs on PRs #1–#14. The other 9 skipped the `eval` job because of the path filter.
"Commit" is the commit the eval reported (`This run: commit ...`).

| Run id | PR / branch | Commit | Gate | Replay F1 | P | R | Problems (of 16) | Case acc. | Calls | Cost (USD) | Injection cost |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [44466465416](https://github.com/cjstock/featureful/actions/runs/44466465416) | #3 02-eval-harness | bf5a32d65cb4 | PASS | 0.846 | 1.000 | 0.733 | 17 | 0.923 | 39 | 0.2060 | n/a |
| [44467373780](https://github.com/cjstock/featureful/actions/runs/44467373780) | #3 | fb099151e839 | PASS | 0.846 | 1.000 | 0.733 | 17 | 0.923 | 39 | 0.2084 | n/a |
| [44469593460](https://github.com/cjstock/featureful/actions/runs/44469593460) | #4 03-ai-call-seam | a1e378699efa | PASS | 0.846 | 1.000 | 0.733 | 17 | 0.923 | 39 | 0.2098 | n/a |
| [44470850702](https://github.com/cjstock/featureful/actions/runs/44470850702) | #4 | 7993687c9517 | PASS | 0.846 | 1.000 | 0.733 | 17 | 0.923 | 39 | 0.2124 | n/a |
| [44580850993](https://github.com/cjstock/featureful/actions/runs/44580850993) | #5 04-escalation | e85c02962d64 | **FAIL** | **0.750** | 1.000 | 0.600 | 18 | 0.923 | 39 | 0.2396 | n/a |
| [44582178982](https://github.com/cjstock/featureful/actions/runs/44582178982) | #6 08-delimit | b3a0e5715b80 | PASS | 1.000 | 1.000 | 1.000 | 16 | 0.923 | 41 | 0.2265 | 0.0115 |
| [44583670316](https://github.com/cjstock/featureful/actions/runs/44583670316) | #6 | a2773cb3b9e1 | PASS | 1.000 | 1.000 | 1.000 | 16 | 0.923 | 41 | 0.2213 | 0.0115 |
| [44584874242](https://github.com/cjstock/featureful/actions/runs/44584874242) | #8 06-boundary-notes | 35814e832542 | PASS | 1.000 | 1.000 | 1.000 | 16 | 0.923 | 41 | 0.2210 | 0.0116 |
| [44585663930](https://github.com/cjstock/featureful/actions/runs/44585663930) | #7 11-freshness | e319fd437d15 | PASS | 0.846 | 1.000 | 0.733 | 17 | 0.923 | 41 | 0.2254 | 0.0115 |
| [44586295587](https://github.com/cjstock/featureful/actions/runs/44586295587) | #8 | 967402d4a8e5 | PASS | 1.000 | 1.000 | 1.000 | 16 | 0.923 | 41 | 0.2149 | 0.0115 |
| [44588763131](https://github.com/cjstock/featureful/actions/runs/44588763131) | #5 | cb091e01eebb | PASS | 0.846 | 1.000 | 0.733 | 17 | 0.923 | 41 | 0.2553 | 0.0116 |
| [44591092882](https://github.com/cjstock/featureful/actions/runs/44591092882) | #5 | 88631f1be352 | PASS | 0.889 | 1.000 | 0.800 | 17 | 0.923 | 41 | 0.2529 | 0.0114 |
| [44600353731](https://github.com/cjstock/featureful/actions/runs/44600353731) | #11 07-budget | 4d23031c1a01 | PASS | 0.846 | 1.000 | 0.733 | 17 | 0.923 | 41 | 0.2572 | 0.0116 |
| [44602763438](https://github.com/cjstock/featureful/actions/runs/44602763438) | #11 | 7e227cfe0be6 | PASS | 0.846 | 1.000 | 0.733 | 17 | 0.923 | 41 | 0.2523 | 0.0116 |
| [44605824036](https://github.com/cjstock/featureful/actions/runs/44605824036) | #12 09-inbox-metrics | f3e45a6fe4c7 | PASS | 0.846 | 1.000 | 0.733 | 17 | 0.923 | 41 | 0.2531 | 0.0114 |
| [44608160332](https://github.com/cjstock/featureful/actions/runs/44608160332) | #14 v2 → main | db9891f141b9 | PASS | 0.846 | 1.000 | 0.733 | 17 | 0.923 | 41 | 0.2568 | 0.0114 |

Local runs. Their F1 is recorded only in prose, and their cost in `.scratch/v2/build-status.md:28-53`:

- Baseline `evals/baseline.json` (commit `839c378e0544`, 2026-11-19T05:36Z): F1 0.846 (`evals/baseline.json:8`), 39 calls, $0.2090 (`evals/baseline.json:268-269`).
- Ticket 04, commit `e85c02962d64`: "PASS, identical to baseline" (so F1 0.846), $0.2362 (`.scratch/v2/build-status.md:39`). The same commit scored **0.750** in CI ($0.2396, run 44580850993). `.scratch/v2/issues/build/04-escalation.md:17` confirms that "the local live run of the same commit matched the baseline exactly".
- Local runs for tickets 03, 08 and 06 ($0.2058, $0.2257, $0.2243) and ticket 07's aborted run ($0.2212, 36 calls) have a cost line but no recorded F1.

### Runs with identical Matcher inputs

Rule used: the commits have byte-identical copies of every file on the replay's Matcher path. Those files are `src/lib/intake/llm-matcher.ts` (prompt and call), `src/lib/customer-text.ts`, `src/lib/match-review.ts`, `src/lib/intake/index.ts`, `scripts/seed-data.ts` (the 26 Requests) and `evals/harness/run.ts`. The Matcher output cap (`matcher: 1_000`) is the same at every commit. I checked this with `jj file show -r <commit> ... | sha256sum`. It shows identical source, not identical bytes sent on the wire.

| Group | Runs | Replay F1 | F1 min / max / stdev | Cost min / max / mean / stdev |
| --- | --- | --- | --- | --- |
| Same commit `e85c02962d64` (local + CI) | 2 | 0.846, 0.750 | 0.750 / 0.846 / 0.068 | $0.2362 / $0.2396 / $0.2379 / $0.0024 |
| `a2773cb3b9e1`, `e319fd437d15` (08 fix pass; 11 branched from it; all listed files identical) | 2 CI | 1.000, 0.846 | 0.846 / 1.000 / 0.109 | $0.2213 / $0.2254 / $0.2233 / $0.0029 |
| `35814e832542`, `967402d4a8e5` (06; Matcher path identical, only `cases.ts`/config differ) | 2 CI | 1.000, 1.000 | 1.000 / 1.000 / 0 | $0.2149 / $0.2210 / $0.2180 / $0.0043 |
| Current v2 Matcher: `88631f1be352`, `4d23031c1a01`, `7e227cfe0be6`, `f3e45a6fe4c7`, `db9891f141b9` | 5 CI | 0.889, 0.846, 0.846, 0.846, 0.846 | 0.846 / 0.889 / 0.019 | $0.2523 / $0.2572 / $0.2545 / $0.0023 |

Across all 16 CI runs: F1 min 0.750, max 1.000, mean 0.881, stdev 0.076. Cost min $0.2060, max $0.2572, mean $0.2321, stdev $0.0198. The cross-commit cost spread mostly reflects code changes (+2 injection calls from ticket 08, the `closestProblem` paragraph from ticket 04), not noise.

### Shape of the noise

- Precision was 1.000 in every run. All F1 movement came from recall, that is, from how many Problems the replay created: 16, 17 or 18 for 16 expected groups.
- F1 is pairwise over the 26 replayed Requests (`evals/harness/score.ts:15-34`). The answer key has 15 same-group pairs, so recall moves in steps of 1/15. Observed values: 1.000 (16 Problems, 15/15 pairs), 0.889 (17, 12/15), 0.846 (17, 11/15), 0.750 (18, 9/15). One more or one fewer split moves F1 by 0.04–0.15.
- The gate's F1 threshold is a drop of 0.05 from the baseline's 0.846 (`evals/harness/gate.ts:8`, `:49`). A single extra split below the baseline (0.846 → 0.750) fails it.
- The 13 fixed-state cases did not vary. Case accuracy was 0.923 in all 16 CI runs, always with the same single failure (`boundary-scale-recipe-cup`).
- The cost gate (+25%, `evals/harness/gate.ts:10`) is set against the v1 baseline of $0.2090. The current group's runs are +20.7% to +23.1% over it. Same-input cost spread is about ±$0.003 (stdev ≈ 1% of cost).
- Other observed nondeterminism: in the boundary-notes ablation, arm (a) scored 8/8 wins in run 1 and 7/8 in run 2 on identical inputs (`evals/matcher/ablation/result.json:18-32`).
- `.scratch/v2/build-status.md:87` and `docs/build-ledger.md:47` say "the same commit scored F1 0.846 locally and 1.000 in CI". **Not verified.** No local run with F1 1.000 or 0.846 can be matched to a CI run of the same commit from the records. The verifiable same-commit disagreement is `e85c02962d64`: 0.846 local, 0.750 CI.

## 2. Temperature

### What the eval Matcher sends today

- No temperature is set anywhere on the Matcher path. The one AI call seam calls `generateText({ model, system, prompt, output, maxOutputTokens, maxRetries: 0 })` (`src/lib/ai.ts:313-320`), with no `temperature`, `topP`, `topK`, `seed`, `providerOptions` or thinking setting. The Matcher calls it with `module`, `system`, `prompt`, `schema` and `maxOutputTokens: AI_MAX_OUTPUT_TOKENS.matcher` (1,000) (`src/lib/intake/llm-matcher.ts:105-115`, `src/lib/config.ts:21`). `evals/` and `scripts/eval.ts` set none either. `grep -rn temperature src evals scripts` finds only seed text about coffee temperatures.
- Model: `claude-sonnet-5-5` (`src/lib/config.ts:4`).
- The AI SDK core (`ai` 7.0.171, from the lockfile `package-lock.json:4494-4495`) adds no default temperature. It passes `temperature` through as given, here `undefined` (`node_modules/ai/dist/index.js:2084-2112`).
- With no `thinking` field, Claude Sonnet 5.5 runs **adaptive thinking**: "On Claude Sonnet 5.5, a request with no `thinking` field runs with adaptive thinking" ([Sonnet 5.5 migration guide, "Thinking runs by default"](https://platform.claude.com/docs/en/models/sonnet-5-5/migration-guide#thinking-on-by-default)). The default effort on the Claude API is `high` ([same guide, "Recommended changes"](https://platform.claude.com/docs/en/models/sonnet-5-5/migration-guide#recommended-changes)). So the eval Matcher samples at the API defaults, with adaptive thinking at effort `high`.

### Is `temperature: 0` supported on `claude-sonnet-5-5`?

No, per Anthropic's primary docs:

- [Claude Sonnet 5.5 migration guide](https://platform.claude.com/docs/en/models/sonnet-5-5/migration-guide): "**Sampling parameters return an error.** Remove `temperature`, `top_p`, and `top_k`." The guide's minimal working request "leaves out five settings that return a 400 error", sampling parameters among them. Its checklist for Sonnet 4.6 or earlier says "Remove `temperature`, `top_p`, and `top_k`."
- [API versions](https://platform.claude.com/docs/en/api/versioning): on `anthropic-version: 2026-10-21`, "The `temperature`, `top_p`, and `top_k` request parameters are removed. A request that sends any of them returns a 400 error on every model." The [Messages create reference](https://platform.claude.com/docs/en/api/messages/create) no longer lists `temperature` among the request parameters.
- Secondary (Anthropic's bundled `claude-api` skill, not a docs page): on `2023-06-01`, Sonnet 5.x is described as rejecting *non-default* values and accepting the default if sent. Either way, `0` is not accepted.

### Is output deterministic at temperature 0?

Not even where temperature is accepted. [Glossary, "Temperature"](https://platform.claude.com/docs/en/about-claude/glossary#temperature): "Even with temperature set to 0, the results will not be fully deterministic, and identical inputs might produce different outputs across API calls. This applies both to Anthropic's first-party inference service and to inference through third-party cloud providers."

### Does the installed AI SDK pass temperature through?

No, not for this model. `@ai-sdk/anthropic` 4.0.103 (lockfile `package-lock.json:46-47`) drops it:

- Its model catalogue gives `claude-sonnet-5-5` the runtime `currentClaudeWithoutSampling` (`samplingParameters: false`) (`node_modules/@ai-sdk/anthropic/dist/index.js:184-188`, `:208-218`). That makes `rejectsSamplingParameters` true (`:473`).
- In `prepareRequest`, when `rejectsSamplingParameters` is true, a given `temperature` is set to `undefined`. The SDK only emits a warning, `temperature is not supported by claude-sonnet-5-5 and will be ignored` (`:4368-4376`). `topK` and `topP` are handled the same way (`:4381`, `:4389`). A `seed` only produces an "unsupported" warning (`:4309-4312`).
- So adding `temperature: 0` to `generateText` would **not** reach the API: the request would go out unchanged, with only an SDK warning. The provider sends `anthropic-version: 2023-06-01` (`:7713`).

## 3. Cost of one eval run

- **Per-run cap:** 60 AI calls or $1.00 (`evals/harness/meter.ts:18`). A run refuses to start if its offline worst-case estimate exceeds the cap (`scripts/eval.ts` header and `main`).
- **Current shape (v2 tip):** 41 AI calls. That is 26 replay Matcher calls, 13 fixed-state Matcher calls and 2 Evaluator injection calls (39 Matcher calls per the report's "AI calls 39 → 41, +2" and "It took 2 AI calls").
- **Measured cost on the current v2 Matcher (5 CI runs):** mean **$0.2545**, range $0.2523–$0.2572, stdev $0.0023 (table above; latest run 44608160332: $0.2568).
  - Injection check: $0.0114–$0.0116 per run (2 calls).
  - Matcher part (total minus injection): about $0.243 per run, or about $0.0062 per Matcher call on average. The replay's 26 calls alone are about $0.16 at that average. This is approximate: replay prompts grow as Problems accumulate, and no per-call breakdown is logged.
- **Worst-case pre-run estimate at v2 tip:** $0.5695 for 41 calls (run 44608160332: "Estimate (worst case): $0.5695 for 41 AI calls (prompt chars ÷ 3 at $2.5/MTok in; 1000 output tokens per Matcher call and 1500 per Evaluator call at $10/MTok)"). Whether a run may start is decided against this number, not the measured cost.
- **Prices used** (`src/lib/config.ts:10`): input $2, output $10, cache read $0.10, cache write $2.50 per MTok. These match [Anthropic pricing](https://platform.claude.com/docs/en/about-claude/pricing) for Claude Sonnet 5.5: base input $2/MTok, 5m cache writes $2.50, 1h cache writes $4, cache hits $0.10 (0.05× base), output $10. Batch: $1 in / $5 out.
- **Arithmetic for N whole runs** at the measured mean $0.2545: N=2 ≈ $0.51, N=3 ≈ $0.76, N=5 ≈ $1.27. Worst-case estimates for N whole runs: N=2 ≈ $1.14 and N=3 ≈ $1.71, both over the $1/run cap if done inside one run. These are multiplications, not measurements. The worst-case cost of the replay portion alone is not in any log. `npm run eval -- --estimate` (offline) reports only the whole-run total today.
- **Historical eval spend:** the v2 build spent $5.33 in total on eval and ablation runs (`.scratch/v2/build-status.md:24`). The v2.1 effort's limit is ≤ $3 of app AI spend (`.scratch/v2.1/map.md`, Notes).

## Could not verify

- The "0.846 locally and 1.000 in CI, same commit" claim in `.scratch/v2/build-status.md:87` / `docs/build-ledger.md:47` (see §1).
- Local-run F1 for tickets 03, 08 and 06: only cost was recorded.
- Whether the API itself returns 400 for `temperature: 0` on `claude-sonnet-5-5` under `2023-06-01`. The docs say sampling parameters return an error, but testing it would cost money. Under the installed SDK the question is moot, because the value is stripped before sending.
- Byte-identical prompts across the "identical input" groups. Grouping is by source-file hashes, not by recorded AI call rows: CI runs use an in-memory DB and don't keep them.
