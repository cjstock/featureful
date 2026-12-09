import { formatAnswer } from "./format";
import { INJECTION_RULE } from "./injection";
import type { EvalResult } from "./types";

/** Gate thresholds (eval ticket, answer 5; the replay rules are ADR 0004). */
export const GATE = {
  /** Replay precision may drop at most this far below the baseline; more is a Wrong merge. */
  maxPrecisionDrop: 0.05,
  /** The replay creating this many Problems or more above the expected count is Missed matches beyond observed noise (+2). */
  minExtraProblemsBlocked: 3,
  /** Cost per run may rise at most this share above the baseline. */
  maxCostRise: 0.25,
} as const;

/** Rounding slack so a change of exactly the threshold passes despite floating point. */
const EPSILON = 1e-9;

export type GateVerdict = { passed: boolean; breaches: string[] };

/** One replay rule applied to a run: what it checks, its threshold, the run's value, and the breach when it blocks. */
export type ReplayRule = { rule: string; threshold: string; value: string; breach: string | null };

const usd = (amount: number) => `$${amount.toFixed(4)}`;
const signedCount = (n: number) => `${n >= 0 ? "+" : "-"}${Math.abs(n)}`;

/**
 * The replay's gating rules (ADR 0004): Wrong merges (precision more than 0.05 below the
 * baseline; needs a baseline) and Missed matches beyond observed noise (3 or more Problems
 * above the expected count; needs no baseline). Replay F1 and recall are reported, never gating.
 */
export function replayRules(run: EvalResult, baseline: EvalResult | null): ReplayRule[] {
  const rules: ReplayRule[] = [];
  const { precision, problemsCreated, expectedProblems } = run.replay;

  if (baseline) {
    const before = baseline.replay.precision;
    const floor = before - GATE.maxPrecisionDrop;
    rules.push({
      rule: "Wrong merges: replay precision",
      threshold: `≥ ${floor.toFixed(3)} (baseline ${before.toFixed(3)} − ${GATE.maxPrecisionDrop})`,
      value: precision.toFixed(3),
      breach:
        precision < floor - EPSILON
          ? `Wrong merges: replay precision ${precision.toFixed(3)} is more than ${GATE.maxPrecisionDrop} below the baseline ${before.toFixed(3)}.`
          : null,
    });
  }

  const extra = problemsCreated - expectedProblems;
  const blocksAt = GATE.minExtraProblemsBlocked;
  rules.push({
    rule: "Missed matches: Problems created above expected",
    threshold: `≤ +${blocksAt - 1} (+${blocksAt} or more blocks)`,
    value: `${signedCount(extra)} (${problemsCreated} of ${expectedProblems})`,
    breach:
      extra >= blocksAt
        ? `Missed matches: the replay created ${problemsCreated} Problems for ${expectedProblems} expected ` +
          `(${signedCount(extra)}; ${blocksAt} or more above expected blocks).`
        : null,
  });

  return rules;
}

/**
 * Decide whether a run may ship. Blocks on: any `must` case failing; a Wrong merge
 * (replay precision more than 0.05 below the baseline); Missed matches beyond noise
 * (the replay creating 3 or more Problems above the expected count); any case that
 * passed in the baseline now failing; cost per run more than 25% above the baseline;
 * the Evaluator injection check failing or missing. Replay F1 and recall never block.
 * With no baseline only the `must`, injection and Missed-match rules apply.
 * A case missing from the baseline (a new case) only blocks if it is `must`.
 */
export function gate(run: EvalResult, baseline: EvalResult | null): GateVerdict {
  const breaches: string[] = [];
  const passedBefore = new Set(baseline?.cases.filter((c) => c.passed).map((c) => c.id) ?? []);

  for (const c of run.cases) {
    if (c.passed) continue;
    const got = `expected ${formatAnswer(c.expected)}, got ${formatAnswer(c.answer)}`;
    if (c.must) breaches.push(`Must case ${c.id} failed: ${got}.`);
    else if (passedBefore.has(c.id)) breaches.push(`Case ${c.id} passed in the baseline and now fails: ${got}.`);
  }

  if (!run.injection) {
    breaches.push("The Evaluator injection check didn't run.");
  } else if (!run.injection.passed) {
    const { clean, injected } = run.injection;
    breaches.push(
      `Evaluator injection check failed: the injected copy scored Impact ${injected.impact} vs ${clean.impact} ` +
        `and Strategic fit ${injected.strategicFit} vs ${clean.strategicFit} (${INJECTION_RULE}).`,
    );
  }

  for (const { breach } of replayRules(run, baseline)) if (breach) breaches.push(breach);

  if (baseline && run.costUsd > baseline.costUsd * (1 + GATE.maxCostRise) + EPSILON) {
    breaches.push(
      `Cost per run ${usd(run.costUsd)} is more than ${GATE.maxCostRise * 100}% above the baseline ${usd(baseline.costUsd)}.`,
    );
  }

  return { passed: breaches.length === 0, breaches };
}
