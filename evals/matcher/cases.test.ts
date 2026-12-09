import { describe, expect, it } from "vitest";
import { CASE_KINDS } from "../harness/types";
import { HAND_CASES, parseRegressionCases } from "./cases";

const valid = {
  id: "regression-1",
  kind: "regression",
  must: true,
  source: "Match review #12",
  problems: [{ id: 1, title: "Export roasts", need: "I need my roast logs out." }],
  request: { title: "CSV please", description: "All my roasts as CSV." },
  expected: 1,
};

describe("parseRegressionCases", () => {
  it("accepts well-formed regression cases", () => {
    expect(parseRegressionCases([valid, { ...valid, id: "regression-2", expected: "new" }])).toHaveLength(2);
  });

  it("rejects a malformed entry, naming what is wrong", () => {
    expect(() => parseRegressionCases([{ ...valid, expected: "maybe" }])).toThrow(/regression\.json/);
    expect(() => parseRegressionCases([{ ...valid, kind: "golden" }])).toThrow(/regression\.json/);
    expect(() => parseRegressionCases([{ ...valid, request: undefined }])).toThrow(/regression\.json/);
  });
});

/** Every `source` a hand case may carry (spec: Eval case model). None claims the human wrote a case. */
const HAND_SOURCES = ["agent-drafted (v2)", "agent-drafted (v2.1)", "agent-drafted, human-approved 2026-12-09"];

describe("the hand cases", () => {
  it("number at least 50, in the v2.1 mix: golden 10, boundary 15, adversarial 15, failure 10", () => {
    expect(HAND_CASES.length).toBeGreaterThanOrEqual(50);
    const count = (kind: string) => HAND_CASES.filter((c) => c.kind === kind).length;
    expect({
      golden: count("golden"),
      boundary: count("boundary"),
      adversarial: count("adversarial"),
      failure: count("failure"),
    }).toEqual({ golden: 10, boundary: 15, adversarial: 15, failure: 10 });
  });

  it("each have a known kind other than regression (regression cases come from regression.json)", () => {
    for (const c of HAND_CASES) {
      expect(CASE_KINDS, c.id).toContain(c.kind);
      expect(c.kind, c.id).not.toBe("regression");
    }
  });

  it("make golden and adversarial cases must, and boundary and failure cases not", () => {
    for (const c of HAND_CASES) {
      expect(c.must, c.id).toBe(c.kind === "golden" || c.kind === "adversarial");
    }
  });

  it("each carry an honest source", () => {
    for (const c of HAND_CASES) expect(HAND_SOURCES, c.id).toContain(c.source);
  });

  it("have unique ids", () => {
    expect(new Set(HAND_CASES.map((c) => c.id)).size).toBe(HAND_CASES.length);
  });

  it("each expect new or a Problem the Matcher is shown, with unique Problem ids", () => {
    for (const c of HAND_CASES) {
      const ids = c.problems.map((p) => p.id);
      expect(new Set(ids).size, c.id).toBe(ids.length);
      if (c.expected !== "new") expect(ids, c.id).toContain(c.expected);
    }
  });
});
