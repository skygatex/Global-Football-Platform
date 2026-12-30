import { FootballDataProvider } from "../base-provider.js";

/**
 * Adapter for legally permitted open/curated JSON archives (e.g., local/verified datasets).
 * Never fabricates missing records; returns empty arrays when no dataset is configured.
 */
export class OpenDataAdapter extends FootballDataProvider {
  constructor(options = {}) {
    super({
      name: "open-data",
      priority: options.priority ?? 90,
      enabled: options.enabled ?? true,
      rateLimitPerMinute: 120
    });
    this.records = Array.isArray(options.records) ? options.records : [];
  }

  async getFixtures({ date } = {}) {
    if (!date) return this.records;
    return this.records.filter((r) => r.matchDate === date);
  }

  async getLiveMatches() {
    return this.records.filter((r) => r.status === "live");
  }
}