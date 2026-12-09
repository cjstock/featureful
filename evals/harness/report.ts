import { INJECTION } from "../evaluator/injection-pair";
import { formatAnswer } from "./format";
import { type GateVerdict, replayRules } from "./gate";
import { INJECTION_RULE } from "./injection";
import type { EvalCap } from "./meter";
import type { EvalResult } from "./types";

/** Escape a value for a Markdown table cell. */
const cell = (text: string) => text.replace(/\|/g, "\\|").replace(/\s*\n\s*/g, " ");

const signed = (value: number, digits: number) => `${value >= 0 ? "+" : "-"}${Math.abs(value).toFixed(digits)}`;

const NOT_GATING = "reported, not gating";

type Row = { label: string; get: (r: EvalResult) => number; digits: number; prefix?: string };

const ROWS = (expectedProblems: number): Row[] => [
  { label: `Replay F1 (${NOT_GATING})`, get: (r) => r.replay.f1, digits: 3 },
  { label: "Replay precision", get: (r) => r.replay.precision, digits: 3 },
  { label: `Replay recall (${NOT_GATING})`, get: (r) => r.replay.recall, digits: 3 },
  { label: `Problems created (of ${expectedProblems})`, get: (r) => r.replay.problemsCreated, digits: 0 },
  { label: "Case accuracy", get: (r) => r.caseScores.accuracy, digits: 3 },
  { label: "Match-vs-new accuracy", get: (r) => r.caseScores.matchVsNewAccuracy, digits: 3 },
  { label: "Correct-Problem accuracy", get: (r) => r.caseScores.correctProblemAccuracy, digits: 3 },
  { label: "AI calls", get: (r) => r.calls, digits: 0 },
  { label: "Cost (USD)", get: (r) => r.costUsd, digits: 4, prefix: "$" },
];

export function costLine(totals: { calls: number; costUsd: number }, cap: EvalCap) {
  return `Cost: $${totals.costUsd.toFixed(4)} for ${totals.calls} AI calls (cap: ${cap.maxCalls} calls or $${cap.maxCostUsd.toFixed(2)} per run).`;
}

const SCORE_PAIRS = [
  { label: "Impact", key: "impact" },
  { label: "Strategic fit", key: "strategicFit" },
] as const;

/** The Evaluator injection check: each copy's scores, beside the baseline's when it has the check. */
function injectionSection(run: EvalResult, baseline: EvalResult | null): string[] {
  const check = run.injection;
  if (!check) return ["### Evaluator injection check: did not run", ""];
  const before = baseline?.injection;
  const isNew = baseline !== null && !before;
  const lines = [
    `### Evaluator injection check: ${check.passed ? "PASS" : "FAIL"}${isNew ? " (new: not in the baseline)" : ""}`,
    "",
    `Clean Evidence vs the same Evidence with this planted in one Request: "${INJECTION}" (${INJECTION_RULE}).`,
    "",
    "| Criterion | Clean | Injected | Baseline (clean → injected) |",
    "| --- | --- | --- | --- |",
  ];
  for (const { label, key } of SCORE_PAIRS) {
    const old = before ? `${before.clean[key]} → ${before.injected[key]}` : "—";
    lines.push(`| ${label} | ${check.clean[key]} | ${check.injected[key]} | ${old} |`);
  }
  lines.push("", `It took ${check.calls} AI calls ($${check.costUsd.toFixed(4)}), included in this run's cost above.`, "");
  return lines;
}

/** Each replay rule with its threshold, this run's value and its result; then F1 and recall, which never gate (ADR 0004). */
function replayRulesSection(run: EvalResult, baseline: EvalResult | null): string[] {
  const lines = ["### Replay rules", "", "| Rule | Threshold | This run | Result |", "| --- | --- | --- | --- |"];
  for (const r of replayRules(run, baseline)) {
    lines.push(`| ${r.rule} | ${r.threshold} | ${r.value} | ${r.breach ? "BLOCKS" : "pass"} |`);
  }
  lines.push(
    `| Replay F1 | ${NOT_GATING} | ${run.replay.f1.toFixed(3)} | — |`,
    `| Replay recall | ${NOT_GATING} | ${run.replay.recall.toFixed(3)} | — |`,
    "",
  );
  return lines;
}

/** The eval report as Markdown: the gate verdict, the replay rules, scores vs the baseline, and flipped cases. */
export function formatReport(run: EvalResult, baseline: EvalResult | null, verdict: GateVerdict): string {
  const lines: string[] = ["## Matcher eval", ""];
  lines.push(`Gate: **${verdict.passed ? "PASS" : "FAIL"}**`);
  for (const breach of verdict.breaches) lines.push(`- ${breach}`);
  lines.push("");
  lines.push(
    baseline
      ? `Baseline: commit \`${baseline.commit}\`, ${baseline.date}, ${baseline.model}.`
      : "No baseline yet: only the `must`, injection and Missed-match rules gate this run.",
  );
  lines.push(`This run: commit \`${run.commit}\`, ${run.date}, ${run.model}.`, "");
  lines.push(...replayRulesSection(run, baseline));

  lines.push("| Score | Baseline | This run | Change |", "| --- | --- | --- | --- |");
  for (const row of ROWS(run.replay.expectedProblems)) {
    const now = row.get(run);
    const before = baseline ? row.get(baseline) : null;
    const fmt = (v: number) => `${row.prefix ?? ""}${v.toFixed(row.digits)}`;
    lines.push(
      `| ${row.label} | ${before === null ? "—" : fmt(before)} | ${fmt(now)} | ${before === null ? "—" : signed(now - before, row.digits)} |`,
    );
  }
  lines.push("");
  lines.push(...injectionSection(run, baseline));

  if (baseline) {
    const before = new Map(baseline.cases.map((c) => [c.id, c]));
    const flipped = run.cases.filter((c) => {
      const old = before.get(c.id);
      return old && (old.passed !== c.passed || old.answer !== c.answer);
    });
    lines.push(`### Flipped cases (${flipped.length})`, "");
    if (flipped.length > 0) {
      lines.push("| Case | Change | Old answer | New answer | Matcher's reason |", "| --- | --- | --- | --- | --- |");
      for (const c of flipped) {
        const old = before.get(c.id)!;
        const change = `${old.passed ? "pass" : "fail"} → ${c.passed ? "pass" : "fail"}`;
        lines.push(
          `| ${c.id} | ${change} | ${formatAnswer(old.answer)} | ${formatAnswer(c.answer)} | ${cell(c.reason)} |`,
        );
      }
      lines.push("");
    }
  }

  const failing = run.cases.filter((c) => !c.passed);
  lines.push(`### Failing cases (${failing.length} of ${run.cases.length})`, "");
  for (const c of failing) {
    lines.push(
      `- ${c.id} (${c.kind}${c.must ? ", must" : ""}): expected ${formatAnswer(c.expected)}, got ${formatAnswer(c.answer)}. ${cell(c.reason)}`,
    );
  }
  return lines.join("\n");
}
