/**
 * The demo seed (`seedDemo`), run with the offline model and a fixed `now`, checked through the
 * same metrics functions `/review` reads. No AI calls leave the process.
 */
import { beforeAll, describe, expect, it } from "vitest";
import { eq, isNotNull } from "drizzle-orm";
import { createDb, type Db } from "@/db";
import { aiCalls, matchingDecisions, problems, requests } from "@/db/schema";
import {
  agreementRates,
  costPerRequest,
  escalationRate,
  regressionCasesMarked,
  seededDemoData,
  timeToDecision,
} from "@/lib/review-metrics";
import { SEED_DECISIONS, SEED_REQUESTS } from "./seed-data";
import { seedDemo } from "./seed-demo";

const NOW = new Date("2026-12-09T08:00:00.000Z");
const DAY_MS = 24 * 60 * 60 * 1000;
const daysBefore = (at: Date) => (NOW.getTime() - at.getTime()) / DAY_MS;

let db: Db;
let summary: Awaited<ReturnType<typeof seedDemo>>;

beforeAll(async () => {
  db = createDb(":memory:");
  summary = await seedDemo(db, { model: "offline", now: NOW, log: () => {} });
});

/** Every Matching decision with its Request's seed key and group, in intake order. */
function decisions() {
  const byTitle = new Map(SEED_REQUESTS.map((r) => [r.title, r]));
  return db
    .select({ d: matchingDecisions, title: requests.title, problemId: requests.problemId })
    .from(matchingDecisions)
    .innerJoin(requests, eq(requests.id, matchingDecisions.requestId))
    .orderBy(matchingDecisions.id)
    .all()
    .map(({ d, title, problemId }) => ({ ...d, key: byTitle.get(title)!.key, group: byTitle.get(title)!.group, problemId }));
}

describe("seed data", () => {
  it("keeps the Requests' intake order (the eval replays them oldest first)", () => {
    const order = [...SEED_REQUESTS].sort((a, b) => b.daysAgo - a.daysAgo).map((r) => r.key);
    expect(order).toEqual([
      "export-csv-alex",
      "ratio-priya",
      "inventory-tomas",
      "grinder-marco",
      "artisan-lucas",
      "export-dana",
      "repeat-priya",
      "darkmode-alex",
      "ratio-wen",
      "rest-wen",
      "inventory-alex",
      "cupping-tomas",
      "export-hana",
      "social-marco",
      "grinder-ines",
      "water-ines",
      "cafe-dana",
      "ratio-marco",
      "scale-lucas",
      "offline-hana",
      "weightloss-tomas",
      "export-lucas",
      "repeat-ines",
      "inventory-dana",
      "units-wen",
      "artisan-hana",
    ]);
    expect(new Set(SEED_REQUESTS.map((r) => r.daysAgo)).size).toBe(SEED_REQUESTS.length); // no ties
  });

  it("decides each group's Problem after the group's first Request", () => {
    for (const d of SEED_DECISIONS) {
      const first = Math.max(...SEED_REQUESTS.filter((r) => r.group === d.group).map((r) => r.daysAgo));
      expect(d.daysAgo, d.group).toBeLessThan(first);
      expect(d.daysAgo, d.group).toBeGreaterThan(0);
    }
  });
});

describe("seedDemo (offline model, fixed now)", () => {
  it("spreads the Requests over the timeline: 12 in the last 7 days, the rest back to 58 days", () => {
    const ages = db.select({ createdAt: requests.createdAt }).from(requests).all().map((r) => daysBefore(r.createdAt));
    expect(ages).toHaveLength(SEED_REQUESTS.length);
    expect(ages.filter((a) => a <= 7)).toHaveLength(12);
    expect(Math.max(...ages)).toBeCloseTo(58);
    expect(Math.min(...ages)).toBeGreaterThan(0);
  });

  it("gives the 7-day metrics enough data: Escalation rate and Cost per Request have n >= 10", () => {
    const escalation = escalationRate(db, NOW);
    expect(escalation.n).toBe(12);
    expect(escalation.value).not.toBeNull();
    const cost = costPerRequest(db, NOW);
    expect(cost.n).toBe(12);
    expect(cost.value).not.toBeNull();
  });

  it("Sam reviews every Escalated decision and no Auto-accepted one, on the timeline", () => {
    const all = decisions();
    const escalated = all.filter((d) => d.escalationReasons!.length > 0);
    expect(escalated.length).toBeGreaterThanOrEqual(4);
    expect(all.filter((d) => d.verdict !== null).map((d) => d.id)).toEqual(escalated.map((d) => d.id));
    for (const d of escalated) {
      expect(d.reviewedAt!.getTime()).toBeGreaterThan(d.createdAt.getTime());
      expect(d.reviewedAt!.getTime()).toBeLessThanOrEqual(NOW.getTime());
    }
    expect(summary.reviews).toBe(escalated.length);
  });

  it("verdicts follow the group answer key: Confirm, Move to the group's Problem, Split when it has none", () => {
    const all = decisions();
    const verdicts = Object.fromEntries(all.filter((d) => d.verdict).map((d) => [d.key, d.verdict]));
    // The offline model's scripted hesitations and errors (see OFFLINE_SCRIPT in seed-demo.ts):
    const corrections = {
      "artisan-lucas": "split", // its group's earliest Request, wrongly merged into export: no import Problem yet
      "export-hana": "move", // Missed match: a new Problem beside the export Problem
      "weightloss-tomas": "split", // Wrong merge into the inventory Problem; no weightloss Problem yet
      "artisan-hana": "move", // Missed match: onto the import Problem Sam's earlier Split made
    };
    expect(verdicts).toMatchObject({ "ratio-marco": "confirm", ...corrections }); // ratio-marco: right match, low confidence
    // Everything else Sam reviewed (spot checks) was matched right, so Confirmed.
    for (const [key, verdict] of Object.entries(verdicts)) {
      if (!(key in corrections)) expect(verdict, key).toBe("confirm");
    }
    for (const d of all.filter((x) => x.verdict === "move" || x.verdict === "split")) {
      expect(d.note, d.key).toMatch(/\w/);
      expect(d.regressionCase, d.key).toBe(true);
    }
    // The import group ends on the Problem Sam's Split created.
    const onProblem = Object.fromEntries(all.map((d) => [d.key, d.problemId]));
    expect(onProblem["artisan-hana"]).toBe(onProblem["artisan-lucas"]);
    // An Auto-accepted wrong merge stays as it is: nobody reviewed it.
    expect(all.find((d) => d.key === "repeat-priya")!.verdict).toBeNull();
    expect(onProblem["repeat-priya"]).toBe(onProblem["grinder-marco"]);
  });

  it("follows the timeline: no Move targets a Problem created after the review", () => {
    const moves = decisions().filter((d) => d.verdict === "move");
    expect(moves.length).toBeGreaterThan(0);
    for (const d of moves) {
      const target = db.select().from(problems).where(eq(problems.id, d.toProblemId!)).get()!;
      expect(target.createdAt.getTime(), d.key).toBeLessThanOrEqual(d.reviewedAt!.getTime());
    }
  });

  it("Regression cases are marked, and the PM agreement rate honestly says too few", () => {
    // Four corrections; the artisan-lucas Split (reviewed 44 days ago) is outside the 30-day window.
    expect(regressionCasesMarked(db, NOW)).toEqual({ marked: 3, corrections: 3 });
    const { spotCheck } = agreementRates(db);
    expect(spotCheck.n).toBeLessThan(10);
    expect(spotCheck.value).toBeNull();
  });

  it("decides 11 Problems through Status changes with the hand-written notes: time to decision n = 11", () => {
    const decided = db.select().from(problems).where(isNotNull(problems.firstDecidedAt)).all();
    const count = (status: string) => decided.filter((p) => p.status === status).length;
    expect({ planned: count("planned"), in_progress: count("in_progress"), shipped: count("shipped"), declined: count("declined") }).toEqual({
      planned: 4,
      in_progress: 2,
      shipped: 2,
      declined: 3,
    });
    expect(decided.map((p) => p.decisionNote).sort()).toEqual(SEED_DECISIONS.map((d) => d.note).sort());
    expect(db.select().from(problems).where(eq(problems.status, "open")).all()).toHaveLength(5);
    for (const p of decided) {
      expect(p.firstDecidedAt!.getTime()).toBeLessThanOrEqual(NOW.getTime());
      // Never decided before the Problem's first Request (repeat's Problem came after its planned time).
      const first = Math.min(
        ...db.select().from(requests).where(eq(requests.problemId, p.id)).all().map((r) => r.createdAt.getTime()),
      );
      expect(p.firstDecidedAt!.getTime(), p.title).toBeGreaterThan(first);
    }
    const timing = timeToDecision(db);
    expect(timing.n).toBe(11);
    expect(timing.medianDays).not.toBeNull();
  });

  it("makes its AI calls as the seed, within the seed meter, and /review labels the data", () => {
    const calls = db.select().from(aiCalls).all();
    const problemCount = db.select().from(problems).all().length;
    // One Matcher call per Request, then one Evaluator call per Problem.
    expect(calls.filter((c) => c.module === "matcher")).toHaveLength(SEED_REQUESTS.length);
    expect(calls.filter((c) => c.module === "evaluator")).toHaveLength(problemCount);
    expect(calls.every((c) => c.source === "seed" && c.outcome === "ok")).toBe(true);
    expect(summary.aiCalls).toBe(calls.length);
    expect(calls.length).toBeLessThanOrEqual(60);
    // Every Matcher call is linked to its Request (so it counts in Cost per Request and eval:pull).
    expect(decisions().every((d) => d.aiCallId !== null)).toBe(true);

    expect(seededDemoData(db)).toBe(true);
    expect(seededDemoData(createDb(":memory:"))).toBe(false);
  });
});
