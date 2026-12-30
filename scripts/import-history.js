import fs from "node:fs";
import path from "node:path";
import { validateMatchRecord } from "./validate-data.js";

const CHECKPOINT_DIR = path.resolve("scripts/.checkpoints");

function parseArgs(argv) {
  const args = {
    startYear: 1960,
    endYear: new Date().getFullYear(),
    phase: "A",
    provider: "open-data",
    batchSize: 25,
    maxRetries: 3,
    resume: true
  };

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--start-year") args.startYear = Number(argv[++i]);
    else if (token === "--end-year") args.endYear = Number(argv[++i]);
    else if (token === "--phase") args.phase = argv[++i];
    else if (token === "--provider") args.provider = argv[++i];
    else if (token === "--batch-size") args.batchSize = Math.max(1, Number(argv[++i]));
    else if (token === "--max-retries") args.maxRetries = Math.max(0, Number(argv[++i]));
    else if (token === "--no-resume") args.resume = false;
  }
  return args;
}

function getCheckpointPath(jobKey) {
  return path.join(CHECKPOINT_DIR, `${jobKey}.json`);
}

function loadCheckpoint(jobKey, resume) {
  if (!resume) return { lastYearIndex: 0, processed: 0, successful: 0, failed: 0, seenKeys: [] };
  const filePath = getCheckpointPath(jobKey);
  if (!fs.existsSync(filePath)) {
    return { lastYearIndex: 0, processed: 0, successful: 0, failed: 0, seenKeys: [] };
  }
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function saveCheckpoint(jobKey, state) {
  fs.mkdirSync(CHECKPOINT_DIR, { recursive: true });
  fs.writeFileSync(getCheckpointPath(jobKey), JSON.stringify(state, null, 2), "utf8");
}

async function fetchYearBatchWithRetry(provider, phase, year, maxRetries) {
  let attempt = 0;
  while (true) {
    try {
      // Controlled hook: no fabricated matches are generated here.
      // Connect a licensed provider or local verified JSON archive in Stage 4+ adapters.
      return { year, phase, provider, records: [], coverageNote: "No external historical feed configured" };
    } catch (err) {
      if (attempt >= maxRetries) throw err;
      const delayMs = Math.min(10000, 500 * 2 ** attempt);
      attempt += 1;
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
}

async function runHistoricalImport() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.startYear < 1960) {
    console.warn("[import:history] Clamping startYear to 1960 per platform archive baseline.");
    opts.startYear = 1960;
  }

  const years = [];
  for (let y = opts.startYear; y <= opts.endYear; y += 1) years.push(y);

  const jobKey = `phase-${opts.phase}-${opts.provider}-${opts.startYear}-${opts.endYear}`;
  const state = loadCheckpoint(jobKey, opts.resume);
  const seen = new Set(state.seenKeys || []);

  console.log(
    `[import:history] Starting job=${jobKey} resume=${opts.resume} totalYears=${years.length} startIndex=${state.lastYearIndex}`
  );

  for (let i = state.lastYearIndex; i < years.length; i += 1) {
    const year = years[i];
    const batch = await fetchYearBatchWithRetry(opts.provider, opts.phase, year, opts.maxRetries);

    for (const record of batch.records) {
      state.processed += 1;
      const dedupeKey = `${opts.provider}:${record.externalId || `${record.matchDate}-${record.homeTeam}-${record.awayTeam}`}`;
      if (seen.has(dedupeKey)) continue;

      const check = validateMatchRecord(record);
      if (!check.valid) {
        state.failed += 1;
        continue;
      }

      seen.add(dedupeKey);
      state.successful += 1;
    }

    state.lastYearIndex = i + 1;
    state.seenKeys = Array.from(seen).slice(-5000);
    saveCheckpoint(jobKey, state);
  }

  const pct = years.length === 0 ? 100 : Number(((state.lastYearIndex / years.length) * 100).toFixed(2));
  console.log(
    `[import:history] Completed ${pct}% | processed=${state.processed} successful=${state.successful} failed=${state.failed} | Checkpoint saved: ${getCheckpointPath(jobKey)}`
  );
}

runHistoricalImport().catch((err) => {
  console.error("[import:history] Fatal error:", err.message);
  process.exitCode = 1;
});