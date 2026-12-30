import { ProviderManager } from "../providers/provider-manager.js";
import { FootballDataOrgAdapter } from "../providers/adapters/football-data-adapter.js";
import { ApiFootballAdapter } from "../providers/adapters/api-football-adapter.js";
import { SportmonksAdapter } from "../providers/adapters/sportmonks-adapter.js";

async function runLiveSync() {
  const manager = new ProviderManager([
    new ApiFootballAdapter({ apiKey: process.env.API_FOOTBALL_KEY, enabled: Boolean(process.env.API_FOOTBALL_KEY) }),
    new FootballDataOrgAdapter({ apiKey: process.env.FOOTBALL_DATA_API_KEY, enabled: Boolean(process.env.FOOTBALL_DATA_API_KEY) }),
    new SportmonksAdapter({ apiToken: process.env.SPORTMONKS_API_KEY, enabled: Boolean(process.env.SPORTMONKS_API_KEY) })
  ]);

  try {
    const { provider, data } = await manager.executeWithFailover("getLiveMatches");
    console.log(`[sync:live] Provider=${provider} LiveMatches=${data.length} CheckedAt=${new Date().toISOString()}`);
  } catch (err) {
    console.error("[sync:live] Failed:", err.message);
    process.exitCode = 1;
  }
}

runLiveSync();