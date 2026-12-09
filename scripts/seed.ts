/**
 * Seed a realistic coffee-app demo (see `seedDemo` in seed-demo.ts): people, the Product Strategy,
 * every seed Request through the real Intake pipeline, the PM-activity phase (Sam's Match reviews
 * and Status changes on a simulated timeline ending now), then an evaluation of every Problem.
 *
 *   npm run seed                 # real run: calls the Anthropic API (26 Matcher + ~16 Evaluator calls)
 *   npm run seed -- --dry-run    # offline: the answer-key stand-in model, no network, in-memory db
 *
 * Flags: --dry-run, --db=<path> (default DATABASE_PATH, or :memory: for a dry run),
 *        --max-ai-calls=<n> (default and most 60; the seed aborts rather than exceed it).
 * Every AI call is a seed call (source "seed") metered against SEED_RUN_CAP (60 calls and $1 per
 * run, src/lib/config.ts). Runs sequentially and never retries a failed call itself.
 */
import fs from "node:fs";
import path from "node:path";
import { createDb, DATABASE_PATH } from "@/db";
import { SEED_RUN_CAP } from "@/lib/config";
import { seedDemo } from "./seed-demo";

const args = process.argv.slice(2);
const flag = (name: string) => args.find((a) => a.startsWith(`--${name}=`))?.split("=").slice(1).join("=");
const dryRun = args.includes("--dry-run");
const maxAiCalls = Number(flag("max-ai-calls") ?? SEED_RUN_CAP.maxCalls);
const dbFile = flag("db") ?? (dryRun ? ":memory:" : DATABASE_PATH);

function fail(message: string): never {
  console.error(`\nSeed aborted: ${message}`);
  process.exit(1);
}

async function main() {
  if (!dryRun && !process.env.ANTHROPIC_API_KEY?.trim()) {
    fail("ANTHROPIC_API_KEY is not set. Put it in .env (see .env.example), or use --dry-run.");
  }
  if (!Number.isInteger(maxAiCalls) || maxAiCalls < 1) fail("--max-ai-calls must be a positive integer.");

  console.log(`Seeding ${dbFile}${dryRun ? " (dry run: offline stand-in model, no network)" : ""}`);
  if (dbFile !== ":memory:") fs.mkdirSync(path.dirname(path.resolve(dbFile)), { recursive: true });
  const db = createDb(dbFile);

  let summary;
  try {
    summary = await seedDemo(db, { model: dryRun ? "offline" : "live", now: new Date(), maxAiCalls });
  } catch (error) {
    console.error(error);
    fail(
      `${error instanceof Error ? error.message : String(error)}\n` +
        `The database (${dbFile}) is incomplete: re-run the seed (it wipes the database and starts over).`,
    );
  }
  const { verdicts } = summary;
  console.log(
    `\nDone: ${summary.requests} Requests -> ${summary.problems} Problems. ` +
      `Match reviews: ${summary.reviews} (${verdicts.confirm} Confirm, ${verdicts.move} Move, ${verdicts.split} Split). ` +
      `Problems decided: ${summary.decided}. ` +
      `AI calls: ${summary.aiCalls}/${Math.min(maxAiCalls, SEED_RUN_CAP.maxCalls)}, $${summary.costUsd.toFixed(4)}` +
      `${summary.evaluationsFailed ? `, ${summary.evaluationsFailed} evaluations failed` : ""}.`,
  );
  if (summary.evaluationsFailed) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
