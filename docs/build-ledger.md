# Build ledger: Featureful v2

One row per build ticket, built from timestamps and recorded usage rather than self-reports. Sources:

- **Start/end:** `prompts.txt` orchestration timestamps (start = implementer spawned) and GitHub PR open → merge times
  (PST, 2026-11-18/19).
- **Agent tokens:** the `subagent_tokens` figure from each implementer and reviewer run's completion notice, summed per
  ticket across runs (fix passes resume the agent). The harness's figure may be context size rather than billed tokens,
  and some resumed runs reported cumulatively (noted), so treat these as rough magnitudes. Agent dollar cost isn't
  available to the orchestrator.
- **App AI spend:** the exact cost line of each eval or ablation run (`source: eval`, local and CI), from
  `.scratch/v2/build-status.md`. No `seed` calls were made.
- **Fix passes:** orchestrator-requested passes after `/code-review` (standards + spec), or after a Green skim.
- **Accepted without fixes:** Y if merged with no fix pass.

- **01 Build rails**
  - Lane: 🔴
  - Start: 11-18 21:16
  - PR open → merge: #2 21:19 → 21:24
  - Agent tokens (impl + review): 118.7k + 82.0k
  - App AI spend: $0.00
  - Fix passes: 1
  - Accepted without fixes: N
- **10 Effort/Risk AI estimate**
  - Lane: 🟢
  - Start: 11-18 21:16
  - PR open → merge: #1 21:18 → 21:26
  - Agent tokens (impl + review): 61.1k + 0 (Green: skim)
  - App AI spend: $0.00
  - Fix passes: 0 (orchestrator fixed a spacing nit)
  - Accepted without fixes: Y
- **02 Eval harness + v1 baseline**
  - Lane: 🔴
  - Start: 11-18 21:28
  - PR open → merge: #3 21:37 → 21:48
  - Agent tokens (impl + review): 278.9k + 137.3k
  - App AI spend: $0.62
  - Fix passes: 1
  - Accepted without fixes: N
- **03 AI call seam**
  - Lane: 🔴
  - Start: 11-18 21:49
  - PR open → merge: #4 22:05 → 22:18
  - Agent tokens (impl + review): 477.9k + 167.6k
  - App AI spend: $0.63
  - Fix passes: 1
  - Accepted without fixes: N
- **06 Boundary-notes ablation (CUT)**
  - Lane: 🔴
  - Start: 11-18 21:49
  - PR open → merge: #8 11-19 10:09 → 10:21
  - Agent tokens (impl + review): 766.4k + 135.7k
  - App AI spend: $1.21
  - Fix passes: 1
  - Accepted without fixes: N
- **04 Escalation**
  - Lane: 🔴
  - Start: 11-18 22:19
  - PR open → merge: #5 11-19 09:46 → 10:48 (parked 09:51–10:28 on a noisy F1 gate)
  - Agent tokens (impl + review): 710.1k + 153.7k
  - App AI spend: $0.98
  - Fix passes: 1
  - Accepted without fixes: N
- **08 Delimit Customer text**
  - Lane: 🔴
  - Start: 11-18 22:19
  - PR open → merge: #6 11-19 09:54 → 10:06
  - Agent tokens (impl + review): 407.4k + 129.3k
  - App AI spend: $0.67
  - Fix passes: 1
  - Accepted without fixes: N
- **11 (Stretch) Evaluation freshness**
  - Lane: 🟡
  - Start: 11-19 10:07
  - PR open → merge: #7 10:09 → 10:17
  - Agent tokens (impl + review): 187.3k + 99.1k
  - App AI spend: $0.23
  - Fix passes: 1
  - Accepted without fixes: N
- **05 Escalation inbox**
  - Lane: 🟢
  - Start: 11-19 10:49
  - PR open → merge: #10 10:57 → 10:59
  - Agent tokens (impl + review): 142.4k + 0 (Green: skim)
  - App AI spend: $0.00
  - Fix passes: 0
  - Accepted without fixes: Y
- **07 Budget, rate limit, off switch**
  - Lane: 🔴
  - Start: 11-19 10:49
  - PR open → merge: #11 11:38 → 11:55
  - Agent tokens (impl + review): 311.0k (cumulative across resumes) + 155.5k
  - App AI spend: $0.73
  - Fix passes: 1
  - Accepted without fixes: N
- **09 Inbox metrics**
  - Lane: 🔴 (migration added in fix pass)
  - Start: 11-19 11:56
  - PR open → merge: #12 12:02 → 12:12
  - Agent tokens (impl + review): 283.4k + 117.9k
  - App AI spend: $0.25
  - Fix passes: 1
  - Accepted without fixes: N
- **12 (Stretch) Build ledger**
  - Lane: 🟢
  - Start: 11-19 10:20
  - PR open → merge: #9 + closing chore PR (orchestrator)
  - Agent tokens (impl + review): orchestrator's own
  - App AI spend: $0.00
  - Fix passes: 0
  - Accepted without fixes: —
- **Total**
  - Start: 11-18 21:16 → 11-19 ~12:20
  - PR open → merge: **11 ticket PRs + 2 chore PRs merged**
  - Agent tokens (impl + review): **~3.74M + 1.18M**
  - App AI spend: **$5.33** (+ <$0.0001 key check)
  - Fix passes: **9**
  - Accepted without fixes: **2 of 11** (both Green)

Interruptions:
- 2026-11-18 22:20 → 2026-11-19 09:46: ~11.5 hours with no work, because the orchestrating session hit its Claude Code
  usage limit.
- 2026-11-19 ~11:10: a network error killed the ticket 07 implementer.
- 2026-11-19 ~11:26: a second usage-limit stop, reset by the human.

## Where the bottleneck moved

1. **Review.** Every Red or Yellow PR came back from `/code-review` with at least one real defect, and each was fixed in
   exactly one pass; none needed a second. The defects were:
   - a cost cap that wasn't a hard stop;
   - an error-swallowing failure path;
   - a spoofable AI-call link;
   - a gate loosened by accident;
   - escaping that could be bypassed;
   - an `evaluatedAt` race;
   - Escalation reasons trusted from the client;
   - an unmetered Matcher endpoint that could drain the daily budget;
   - a biased time-to-decision proxy.

   Only the two Green UI tickets merged without fixes.
2. **Eval spend and eval noise.** Once the eval gate existed, each push to an AI-file PR re-ran a ~$0.25 live eval. That
   forced single-push discipline, and later CI-only evals.
   - **Noise:** the 26-Request replay proved noisier than its own gate. The same commit scored F1 0.846 locally and
     1.000 in CI, and one split moves F1 by ±0.1–0.15 against a −0.05 threshold. That parked ticket 04, and with it the
     whole remaining critical path, until a required rebase re-ran the eval and it passed.
   - **Cost:** the gate keeps measuring against v1's $0.209. v2 runs at $0.25–0.26 (+21–23%), because 08 added the
     injection check and 04 added `closestProblem`. The next AI-file change has little room under the 25% limit.
3. **Human decisions.** The next bottleneck is decisions about gate design (replay noise, the cost baseline) and the
   Red-lane reviews. More agent work won't move it.
