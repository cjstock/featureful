/**
 * The demo seed behind `npm run seed`: wipes the database, creates people and the Product
 * Strategy, submits every Request in seed-data.ts through the real Intake pipeline (auto-accepting
 * the Matcher's proposal), then runs the PM-activity phase (Sam's Match reviews and Status changes)
 * and evaluates every Problem. Everything happens on one simulated timeline ending at `now`, and
 * through the real actions: nothing writes metrics, Statuses or `first_decided_at` directly.
 *
 * `model: "live"` uses the configured Claude model; `"offline"` uses a stand-in that answers from
 * the seed's own `group` answer key (for `--dry-run` and tests). Either way every AI call is a
 * seed call under the seed meter (SEED_RUN_CAP: 60 calls / $1), recorded with source "seed".
 * Runs sequentially and never retries a failed call itself.
 */
import { and, eq, sql } from "drizzle-orm";
import type { Db } from "@/db";
import {
  aiCalls,
  aiModuleFlips,
  aiModuleSettings,
  matchingDecisions,
  people,
  problems,
  productStrategy,
  requests,
  supports,
} from "@/db/schema";
import { offlineModel, type AiCaller, type AiModel } from "@/lib/ai";
import { createMeter } from "@/lib/ai-meter";
import { SEED_RUN_CAP } from "@/lib/config";
import { changeStatus } from "@/lib/decision-note";
import { evaluateProblem } from "@/lib/evaluator";
import { createIntake } from "@/lib/intake";
import { createLlmMatcher } from "@/lib/intake/llm-matcher";
import { createMatchReview } from "@/lib/match-review";
import { DEFAULT_PRODUCT_STRATEGY, saveProductStrategy } from "@/lib/product-strategy";
import {
  SEED_DECISIONS,
  SEED_EXTRA_SUPPORT,
  SEED_GROUP_NEEDS,
  SEED_PEOPLE,
  SEED_REQUESTS,
  type SeedRequest,
} from "./seed-data";

export type SeedDemoOptions = {
  /** "live": the real Matcher and Evaluator (paid). "offline": the answer-key stand-in, no network. */
  model: "live" | "offline";
  /** The end of the simulated timeline: Requests are `daysAgo` before it, and nothing is after it. */
  now: Date;
  /** Lowers the seed meter's call cap (never above SEED_RUN_CAP). */
  maxAiCalls?: number;
  log?: (line: string) => void;
};

export type SeedDemoSummary = {
  requests: number;
  problems: number;
  /** Match reviews Sam gave (one per Escalated decision), and how many of each verdict. */
  reviews: number;
  verdicts: { confirm: number; move: number; split: number };
  /** Problems given a Status other than Open. */
  decided: number;
  evaluationsFailed: number;
  aiCalls: number;
  costUsd: number;
};

/** The seeded PM who gives every Match review and Status change. */
const PM = "Sam";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Wipe every table and restart ids at 1. */
function reset(db: Db) {
  db.transaction((tx) => {
    tx.delete(matchingDecisions).run();
    tx.delete(aiCalls).run();
    tx.delete(supports).run();
    tx.delete(requests).run();
    tx.delete(problems).run();
    tx.delete(productStrategy).run();
    // AI controls go back to their defaults (every module on, no flips); flips name people.
    tx.delete(aiModuleFlips).run();
    tx.update(aiModuleSettings).set({ on: true }).run();
    tx.delete(people).run();
    tx.run(sql`DELETE FROM sqlite_sequence`);
  });
}

/** A saved seed Request, in intake order. */
type Placed = { requestId: number; seed: SeedRequest };

/** The saved Requests (in intake order) with their group, only those made by `asOf` if given. */
function placedRows(db: Db, placed: Placed[], asOf?: Date) {
  const groupOf = new Map(placed.map((p) => [p.requestId, p.seed.group]));
  return db
    .select({ id: requests.id, problemId: requests.problemId, createdAt: requests.createdAt })
    .from(requests)
    .orderBy(requests.id)
    .all()
    .filter((r) => !asOf || r.createdAt.getTime() <= asOf.getTime())
    .map((r) => ({ ...r, group: groupOf.get(r.id) }));
}

/**
 * The answer key's Problem for `group` as of `asOf` (default: everything saved): the Problem
 * holding the group's earliest Request among the Problems the group owns. A Problem is owned by
 * the group of its earliest Request (Requests are saved in intake order, so the lowest id). Only
 * Requests made by `asOf` count, so a Problem a later Request created doesn't exist yet then.
 * Undefined when the group owns no Problem.
 */
function groupProblem(db: Db, placed: Placed[], group: string, asOf?: Date): number | undefined {
  const rows = placedRows(db, placed, asOf);
  const owner = new Map<number, string | undefined>();
  for (const r of rows) if (!owner.has(r.problemId)) owner.set(r.problemId, r.group);
  return rows.find((r) => r.group === group && owner.get(r.problemId) === group)?.problemId;
}

/** The Problem the group's earliest Request is on now, whoever owns it (the offline near miss). */
function earliestProblemOf(db: Db, placed: Placed[], group: string): number | undefined {
  return placedRows(db, placed).find((r) => r.group === group)?.problemId;
}

/**
 * How the offline model departs from the answer key, so a dry run exercises every verdict and
 * the timeline rules:
 * - `unsure`: the right match, at low confidence (escalated; Sam Confirms);
 * - `missed`: a new Problem, with the Problem the group's earliest Request is on as a near miss
 *   (escalated; Sam Moves it, or Splits it if the group had no Problem at review time);
 * - `wrong_merge`: a Wrong merge into another group's Problem, at `confidence` (0.6 by default:
 *   escalated; at 0.9 it is Auto-accepted and stays wrong).
 * Otherwise it matches the group's Problem at 0.9, or proposes a new one for a group's first Request.
 */
const OFFLINE_SCRIPT: Record<
  string,
  { kind: "unsure" | "missed" } | { kind: "wrong_merge"; into: string; confidence?: number }
> = {
  // The import group's earliest Request is wrongly merged and Escalated; Sam Splits it (the group
  // has no Problem yet at review time), and later Moves the group's next Request onto that Split.
  "artisan-lucas": { kind: "wrong_merge", into: "export" },
  "artisan-hana": { kind: "missed" },
  // The repeat group's earliest Request is wrongly merged and Auto-accepted, so the group's
  // Problem only appears with its next Request, after Sam's planned decision time.
  "repeat-priya": { kind: "wrong_merge", into: "grinder", confidence: 0.9 },
  "export-hana": { kind: "missed" },
  "ratio-marco": { kind: "unsure" },
  "weightloss-tomas": { kind: "wrong_merge", into: "inventory" },
};

/** The offline Evaluator's answer: a middling score on each factor, plainly labelled. */
const OFFLINE_EVALUATION = JSON.stringify(
  Object.fromEntries(
    ["impact", "strategicFit", "effort", "risk"].map((key) => [
      key,
      { score: 3, reason: "Offline seed (dry run): no AI call was made." },
    ]),
  ),
);

type V4Model = Extract<AiModel, { specificationVersion: "v4" }>;

/** An offline Matcher model: answers the Matcher's prompt for `current()` from the answer key. */
function offlineMatcherModel(db: Db, placed: Placed[], current: () => SeedRequest): AiModel {
  const base = offlineModel("") as V4Model;
  return {
    ...base,
    async doGenerate(options: Parameters<V4Model["doGenerate"]>[0]) {
      const seed = current();
      const target = groupProblem(db, placed, seed.group);
      const script = OFFLINE_SCRIPT[seed.key];
      const match = (problemId: number | undefined, confidence: number, reason: string) =>
        problemId === undefined
          ? { matchedProblemId: null, confidence: 0, reason: "offline: first Request of its group", closestProblem: null }
          : { matchedProblemId: problemId, confidence, reason, closestProblem: null };
      const closest = earliestProblemOf(db, placed, seed.group);
      const answer =
        script?.kind === "missed" && closest !== undefined
          ? { matchedProblemId: null, confidence: 0, reason: "offline: missed match", closestProblem: { id: closest, confidence: 0.6 } }
          : script?.kind === "wrong_merge"
            ? match(groupProblem(db, placed, script.into), script.confidence ?? 0.6, `offline: wrong merge into "${script.into}"`)
            : match(target, script?.kind === "unsure" ? 0.6 : 0.9, `offline: same group "${seed.group}"`);
      const text = JSON.stringify({
        ...answer,
        newProblem: { title: `Need behind: ${seed.title}`, need: `I need ${seed.title.toLowerCase()}.` },
      });
      return (offlineModel(text) as V4Model).doGenerate(options);
    },
  };
}

/** Seed the demo database. Throws (keeping what was written so far) on a failed AI call or the cap. */
export async function seedDemo(db: Db, { model, now, maxAiCalls, log = console.log }: SeedDemoOptions): Promise<SeedDemoSummary> {
  const live = model === "live";
  const cap = Math.min(maxAiCalls ?? SEED_RUN_CAP.maxCalls, SEED_RUN_CAP.maxCalls);
  if (SEED_REQUESTS.length > cap) {
    throw new Error(`${SEED_REQUESTS.length} Requests need more AI calls than the cap of ${cap}.`);
  }
  const at = (daysAgo: number) => new Date(now.getTime() - daysAgo * DAY_MS);

  reset(db);
  db.insert(people).values(SEED_PEOPLE).run();
  const personId = new Map(db.select().from(people).all().map((p) => [p.name, p.id]));
  const personOf = (name: string) => {
    const id = personId.get(name);
    if (id === undefined) throw new Error(`unknown person ${name}`);
    return id;
  };
  const sam = personOf(PM);
  saveProductStrategy(db, DEFAULT_PRODUCT_STRATEGY);
  log(`Created ${personId.size} people and the Product Strategy.\n`);

  // The seed meter, and a clock that follows the simulated timeline (AI call times).
  const meter = createMeter({ maxCalls: cap, maxCostUsd: SEED_RUN_CAP.maxCostUsd }, "Seed");
  let clock = now;
  const placed: Placed[] = [];
  let current: SeedRequest | undefined;
  const caller = (offline: AiModel): AiCaller => ({
    source: "seed",
    person: null,
    meter,
    clock: () => clock,
    ...(live ? {} : { model: offline }),
  });
  const matcherCaller = caller(offlineMatcherModel(db, placed, () => current!));
  const evaluatorCaller = caller(offlineModel(OFFLINE_EVALUATION));
  const intake = createIntake({ db, matcher: createLlmMatcher(db, matcherCaller) });

  // Intake: every Request in timeline order (the eval replays the same order).
  const ordered = [...SEED_REQUESTS].sort((a, b) => b.daysAgo - a.daysAgo);
  for (const [i, seed] of ordered.entries()) {
    const authorId = personOf(seed.author);
    const draft = { title: seed.title, description: seed.description };
    const time = at(seed.daysAgo);
    current = seed;
    clock = time;
    let proposal;
    try {
      proposal = await intake.propose(draft);
    } catch (error) {
      throw new Error(`Matcher failed on "${seed.title}" (not retried)`, { cause: error });
    }
    const decision = proposal.match ? { attachTo: proposal.match.problemId } : { createProblem: proposal.newProblem };
    const { problemId, requestId, createdProblem } = intake.confirm(draft, proposal, decision, authorId);
    placed.push({ requestId, seed });

    // Backdate onto the timeline.
    db.update(requests).set({ createdAt: time }).where(eq(requests.id, requestId)).run();
    db.update(matchingDecisions).set({ createdAt: time }).where(eq(matchingDecisions.requestId, requestId)).run();
    db.update(supports)
      .set({ createdAt: time })
      .where(and(eq(supports.personId, authorId), eq(supports.problemId, problemId)))
      .run();
    if (createdProblem) db.update(problems).set({ createdAt: time }).where(eq(problems.id, problemId)).run();

    const n = `[${String(i + 1).padStart(2)}/${ordered.length}]`;
    log(`${n} ${seed.author}: "${seed.title}"`);
    log(
      proposal.match
        ? `        -> matched Problem #${problemId} "${proposal.match.problemTitle}" (${proposal.match.confidence.toFixed(2)}): ${proposal.match.reason}`
        : `        -> new Problem #${problemId} "${proposal.newProblem.title}"`,
    );
  }
  clock = now;

  // PM activity, 1: Sam reviews every Escalated decision (no Auto-accepted ones), in intake order,
  // with the verdict the `group` answer key gives.
  log(`\nMatch reviews by ${PM}:`);
  const review = createMatchReview({ db });
  const verdicts = { confirm: 0, move: 0, split: 0 };
  const titleOf = (id: number) => db.select({ title: problems.title }).from(problems).where(eq(problems.id, id)).get()!.title;
  for (const { requestId, seed } of placed) {
    const d = db.select().from(matchingDecisions).where(eq(matchingDecisions.requestId, requestId)).get()!;
    if (!d.escalationReasons?.length) continue;
    const currentProblem = db.select({ id: requests.problemId }).from(requests).where(eq(requests.id, requestId)).get()!.id;
    // A day after the decision, or halfway to now for the most recent ones.
    const reviewedAt = new Date(d.createdAt.getTime() + Math.min(DAY_MS, (now.getTime() - d.createdAt.getTime()) / 2));
    // The group's Problem as it stood at review time: one a later Request created doesn't count.
    const target = groupProblem(db, placed, seed.group, reviewedAt);
    const need = SEED_GROUP_NEEDS[seed.group] ?? "a different underlying need.";
    let line: string;
    if (target === currentProblem) {
      review.review(d.id, "confirm", {}, sam, reviewedAt);
      verdicts.confirm++;
      line = `Confirmed on #${currentProblem}`;
    } else if (target !== undefined) {
      review.review(d.id, "move", { targetProblemId: target, note: `Same need as "${titleOf(target)}": ${need}` }, sam, reviewedAt);
      verdicts.move++;
      line = `Moved #${currentProblem} -> #${target}`;
    } else {
      const affected = review.review(
        d.id,
        "split",
        {
          newProblem: { title: d.proposedTitle, need: d.proposedNeed },
          note: `Not the need of "${titleOf(currentProblem)}": ${need}`,
        },
        sam,
        reviewedAt,
      );
      const created = affected[affected.length - 1];
      db.update(problems).set({ createdAt: reviewedAt }).where(eq(problems.id, created)).run();
      verdicts.split++;
      line = `Split #${currentProblem} -> new #${created}`;
    }
    log(`  "${seed.title}" (${d.escalationReasons.join(", ")}): ${line}`);
  }

  // Extra Support, on wherever each Request sits after the reviews.
  log("\nExtra Support:");
  for (const { request: key, people: names } of SEED_EXTRA_SUPPORT) {
    const entry = placed.find((p) => p.seed.key === key);
    if (!entry) throw new Error(`unknown seed Request key ${key}`);
    const problemId = db.select({ id: requests.problemId }).from(requests).where(eq(requests.id, entry.requestId)).get()!.id;
    for (const name of names) db.insert(supports).values({ personId: personOf(name), problemId }).onConflictDoNothing().run();
    log(`  Problem #${problemId}: ${names.join(", ")}`);
  }

  // PM activity, 2: Sam decides 11 groups' Problems through the real Status change, on the timeline.
  log(`\nStatus changes by ${PM}:`);
  // A Problem is never decided before its first Request: if the planned time is earlier (its group's
  // earliest Request went elsewhere, so the Problem came later), Sam decides a day after the first
  // Request instead (or halfway to now), and the log says so.
  const decidedIds = new Set<number>();
  for (const decision of SEED_DECISIONS) {
    const problemId = groupProblem(db, placed, decision.group);
    if (problemId === undefined) {
      log(`  ${decision.group}: SKIPPED, the group has no Problem of its own`);
      continue;
    }
    const firstRequestAt = db
      .select({ at: sql<number>`min(${requests.createdAt})` })
      .from(requests)
      .where(eq(requests.problemId, problemId))
      .get()!.at;
    let decidedAt = at(decision.daysAgo);
    let moved = "";
    if (decidedAt.getTime() < firstRequestAt) {
      decidedAt = new Date(firstRequestAt + Math.min(DAY_MS, (now.getTime() - firstRequestAt) / 2));
      moved = ` (DECIDED LATER than planned: its first Request is after ${decision.daysAgo} days ago)`;
    }
    changeStatus(db, problemId, { status: decision.status, note: decision.note }, decidedAt);
    decidedIds.add(problemId);
    log(`  #${problemId} ${titleOf(problemId)}: ${decision.status}${moved}`);
  }

  // Evaluate every Problem, now.
  const problemIds = db.select({ id: problems.id, title: problems.title }).from(problems).all();
  const used = meter.totals().calls;
  if (used + problemIds.length > cap) {
    throw new Error(
      `evaluating ${problemIds.length} Problems would take ${used + problemIds.length} AI calls, over the cap of ${cap}. ` +
        `Intake and PM activity are saved; evaluate later from the app (PM: Re-evaluate all).`,
    );
  }
  log(`\nEvaluating ${problemIds.length} Problems:`);
  let evaluationsFailed = 0;
  for (const p of problemIds) {
    try {
      const e = await evaluateProblem(db, p.id, evaluatorCaller);
      log(`  #${p.id} ${p.title}: impact ${e.impact.score}, fit ${e.strategicFit.score}, effort ${e.effort.score}, risk ${e.risk.score}`);
    } catch (error) {
      evaluationsFailed++;
      log(`  #${p.id} ${p.title}: evaluation failed (not retried): ${String(error)}`);
    }
  }

  const totals = meter.totals();
  return {
    requests: placed.length,
    problems: problemIds.length,
    reviews: verdicts.confirm + verdicts.move + verdicts.split,
    verdicts,
    decided: decidedIds.size,
    evaluationsFailed,
    aiCalls: totals.calls,
    costUsd: totals.costUsd,
  };
}
