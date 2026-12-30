import { ProviderManager } from "../providers/provider-manager.js";
import { FootballDataOrgAdapter } from "../providers/adapters/football-data-adapter.js";
import { ApiFootballAdapter } from "../providers/adapters/api-football-adapter.js";
import { OpenDataAdapter } from "../providers/adapters/open-data-adapter.js";
import { validateMatchRecord } from "./validate-data.js";

async function runDailySync() {
  const today = new Date().toISOString().slice(0, 10);
  const manager = new ProviderManager([
    new FootballDataOrgAdapter({ apiKey: process.env.FOOTBALL_DATA_API_KEY, enabled: Boolean(process.env.FOOTBALL_DATA_API_KEY) }),
    new ApiFootballAdapter({ apiKey: process.env.API_FOOTBALL_KEY, enabled: Boolean(process.env.API_FOOTBALL_KEY) }),
    new OpenDataAdapter({ records: [] })
  ]);

  try {
    const { provider, data } = await manager.executeWithFailover("getFixtures", { date: today, dateFrom: today, dateTo: today });
    const valid = data.filter((m) => validateMatchRecord(m).valid);
    console.log(`[sync:daily] Provider=${provider} Date=${today} Fetched=${data.length} Valid=${valid.length}`);
  } catch (err) {
    console.error("[sync:daily] Failed:", err.message);
    process.exitCode = 1;
  }
}

runDailySync();