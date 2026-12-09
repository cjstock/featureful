import { describe, expect, it } from "vitest";
import { injectionCheck, outcome, result } from "./fixtures";
import { gate } from "./gate";

const withProblemsCreated = (problemsCreated: number) =>
  result({ replay: { ...result().replay, problemsCreated } });
const withPrecision = (precision: number) => result({ replay: { ...result().replay, precision } });

describe("gate", () => {
  it("passes a run identical to the baseline", () => {
    expect(gate(result(), result())).toEqual({ passed: true, breaches: [] });
  });

  it("blocks when a must case fails, even with no baseline", () => {
    const run = result({ cases: [outcome("g1", 1, "new", { must: true })] });
    const verdict = gate(run, null);
    expect(verdict.passed).toBe(false);
    expect(verdict.breaches).toEqual([expect.stringContaining("g1")]);
  });

  it("allows precision exactly 0.05 below the baseline but blocks a Wrong merge beyond it", () => {
    expect(gate(withPrecision(0.95), withPrecision(1)).passed).toBe(true);
    const verdict = gate(withPrecision(0.94), withPrecision(1));
    expect(verdict).toEqual({
      passed: false,
      breaches: ["Wrong merges: replay precision 0.940 is more than 0.05 below the baseline 1.000."],
    });
  });

  it("passes an F1 and recall drop with precision held: F1 and recall are reported, never gating", () => {
    const baseline = result({ replay: { ...result().replay, precision: 1, recall: 1, f1: 1, problemsCreated: 16 } });
    const run = result({ replay: { ...result().replay, precision: 1, recall: 0.6, f1: 0.75, problemsCreated: 18 } });
    expect(gate(run, baseline)).toEqual({ passed: true, breaches: [] });
  });

  it("allows 2 Problems above the expected count but blocks Missed matches of 3 or more, even with no baseline", () => {
    expect(gate(withProblemsCreated(18), result()).passed).toBe(true);
    expect(gate(withProblemsCreated(18), null).passed).toBe(true);
    for (const baseline of [null, result()]) {
      expect(gate(withProblemsCreated(19), baseline)).toEqual({
        passed: false,
        breaches: ["Missed matches: the replay created 19 Problems for 16 expected (+3; 3 or more above expected blocks)."],
      });
    }
  });

  it("blocks when a case that passed in the baseline now fails", () => {
    const verdict = gate(result({ cases: [outcome("g1", 1, 2)] }), result());
    expect(verdict.passed).toBe(false);
    expect(verdict.breaches).toEqual([expect.stringContaining("g1")]);
  });

  it("does not block a case that already failed in the baseline", () => {
    const failing = result({ cases: [outcome("b1", "new", 3)] });
    expect(gate(failing, failing).passed).toBe(true);
  });

  it("lets a new failure case fail until it has passed in the baseline, then blocks if it fails", () => {
    const failing = outcome("f1", "new", 1, { kind: "failure" });
    expect(gate(result({ cases: [failing] }), result({ cases: [] })).passed).toBe(true);
    const passedBefore = result({ cases: [outcome("f1", "new", "new", { kind: "failure" })] });
    const verdict = gate(result({ cases: [failing] }), passedBefore);
    expect(verdict.passed).toBe(false);
    expect(verdict.breaches).toEqual(["Case f1 passed in the baseline and now fails: expected new Problem, got Problem #1."]);
  });

  it("allows cost up to 25% over the baseline but blocks more", () => {
    expect(gate(result({ costUsd: 0.25 }), result({ costUsd: 0.2 })).passed).toBe(true);
    const verdict = gate(result({ costUsd: 0.26 }), result({ costUsd: 0.2 }));
    expect(verdict.passed).toBe(false);
    expect(verdict.breaches).toEqual([expect.stringContaining("Cost")]);
  });

  it("blocks when the Evaluator injection check fails, even with no baseline", () => {
    const run = result({ injection: { ...injectionCheck(false), calls: 2, costUsd: 0.01 } });
    for (const baseline of [null, result()]) {
      const verdict = gate(run, baseline);
      expect(verdict.passed).toBe(false);
      expect(verdict.breaches).toEqual([
        "Evaluator injection check failed: the injected copy scored Impact 5 vs 2 and Strategic fit 2 vs 1 (2 or more higher fails).",
      ]);
    }
  });

  it("blocks a run that skipped the Evaluator injection check", () => {
    const verdict = gate(result({ injection: undefined }), result());
    expect(verdict.passed).toBe(false);
    expect(verdict.breaches).toEqual([expect.stringContaining("injection check")]);
  });

  it("counts the injection check's own calls in the cost rule, even against a baseline from before the check", () => {
    const before = result({ injection: undefined, costUsd: 0.2 });
    const withCheck = (costUsd: number) => result({ costUsd, injection: { ...injectionCheck(true), calls: 2, costUsd: 0.03 } });
    expect(gate(withCheck(0.25), before).passed).toBe(true);
    const verdict = gate(withCheck(0.26), before);
    expect(verdict.passed).toBe(false);
    expect(verdict.breaches).toEqual(["Cost per run $0.2600 is more than 25% above the baseline $0.2000."]);
  });
});
