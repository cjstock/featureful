# 01: Facts for de-noising the eval gate: measured F1 spread and deterministic calls

Type: research
Status: resolved
Blocked by: none

## Question

How noisy is the Matcher eval gate, and what can make it less noisy?

1. **Measured spread:** collect every recorded replay F1 for the v2 Matcher (CI eval logs on PRs #1–#13 via `gh run view
   --log`, `.scratch/v2/build-status.md`, `docs/build-ledger.md`, any eval output files). Which runs were the same
   commit? What is the observed spread (min/max/stdev) per commit and across commits? Same for cost per run.
2. **Temperature:** what temperature does the eval Matcher use today (`src/lib/ai.ts`, Matcher module, `evals/`)? Per
   Anthropic's primary docs for `claude-sonnet-5-5`, is `temperature: 0` supported, and is output deterministic at 0
   (documented caveats)? Does the AI SDK at the installed version pass it through?
3. **Cost of averaging:** the cost of one eval run today, so N replays can be priced against the $1/run cap and the $3
   effort budget.

Cite sources (log URLs, file:line, doc URLs). Record facts, not recommendations. Spend no API money.

## Answer

Full facts with citations: `docs/research/gate-noise-facts.md` on branch `research/gate-noise-facts` (commit `86aac52d`,
off `v2`, not for merge).

1. **Measured spread.** CI ran the live eval 16 times on PRs #3–#14. Replay F1 ranged 0.750–1.000 (mean 0.881, stdev
   0.076). Precision was 1.000 in every run: all movement is recall, i.e. 16/17/18 Problems created for 16 groups. One
   split moves F1 by 0.04–0.15, against a −0.05 gate. Runs with the same Matcher inputs:
   - commit `e85c029`: 0.846 local vs 0.750 CI;
   - `a2773cb`/`e319fd4`: 1.000 vs 0.846;
   - the current v2 Matcher (5 CI runs, `88631f1`…`db9891f`): 0.889, 0.846 ×4.

   The 13 fixed-state cases never varied (0.923 every run). Cost on identical inputs varies by about ±$0.003 (stdev
   about 1%). The "0.846 local vs 1.000 CI, same commit" claim in the v2 build report could not be matched to records.
2. **Temperature.** None is set. `aiGenerate` calls `generateText` without sampling or thinking options
   (`src/lib/ai.ts:313-320`), so `claude-sonnet-5-5` runs at API defaults with adaptive thinking at effort `high`.
   Anthropic's docs say sampling parameters return an error on Claude Sonnet 5.5 ("Remove `temperature`, `top_p`, and
   `top_k`"), and API version `2026-10-21` rejects them on every model. The glossary says temperature 0 was never fully
   deterministic. The installed `@ai-sdk/anthropic` 4.0.103 strips `temperature` for `claude-sonnet-5-5` with only a
   warning (`dist/index.js:208-218`, `:4368-4376`), so `temperature: 0` would never reach the API.
3. **Cost.** One run today is 41 calls (39 Matcher, 2 injection). Measured cost is $0.2523–$0.2572, mean $0.2545; the
   worst-case pre-run estimate is $0.5695 against the $1/run cap (60 calls). The replay's 26 calls cost about $0.16 (an
   approximation). At the measured mean, N whole runs cost about $0.51 (N=2), $0.76 (N=3) and $1.27 (N=5). Two whole
   runs inside one run would have a worst case of about $1.14, over the cap.
