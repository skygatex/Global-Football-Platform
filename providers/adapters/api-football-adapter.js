import { FootballDataProvider } from "../base-provider.js";

export class ApiFootballAdapter extends FootballDataProvider {
  constructor(options = {}) {
    super({
      name: "api-football",
      priority: options.priority ?? 20,
      enabled: options.enabled ?? true,
      rateLimitPerMinute: options.rateLimitPerMinute ?? 60
    });
    this.apiKey = options.apiKey || "";
    this.baseUrl = options.baseUrl || "https://v3.football.api-sports.io";
  }

  async request(path) {
    if (!this.apiKey) {
      throw new Error("API_FOOTBALL_KEY is missing on server");
    }
    const res = await fetch(`${this.baseUrl}${path}`, {
      headers: { "x-apisports-key": this.apiKey }
    });
    if (!res.ok) {
      const err = new Error(`api-football HTTP ${res.status}`);
      err.status = res.status;
      throw err;
    }
    return res.json();
  }

  async getFixtures({ date } = {}) {
    const targetDate = date || new Date().toISOString().slice(0, 10);
    const data = await this.request(`/fixtures?date=${encodeURIComponent(targetDate)}`);
    return (data.response || []).map((item) => ({
      externalId: String(item.fixture?.id),
      provider: this.name,
      country: item.league?.country || "International",
      competition: item.league?.name || "Competition",
      homeTeam: item.teams?.home?.name || "TBD",
      awayTeam: item.teams?.away?.name || "TBD",
      homeCode: (item.teams?.home?.name || "HOM").slice(0, 3).toUpperCase(),
      awayCode: (item.teams?.away?.name || "AWY").slice(0, 3).toUpperCase(),
      matchDate: (item.fixture?.date || "").slice(0, 10),
      kickoffAt: item.fixture?.date || null,
      status: (item.fixture?.status?.short || "NS").toLowerCase(),
      minute: item.fixture?.status?.elapsed ?? null,
      homeScore: item.goals?.home ?? null,
      awayScore: item.goals?.away ?? null
    }));
  }

  async getLiveMatches() {
    const data = await this.request("/fixtures?live=all");
    return (data.response || []).map((item) => ({
      externalId: String(item.fixture?.id),
      provider: this.name,
      country: item.league?.country || "International",
      competition: item.league?.name || "Competition",
      homeTeam: item.teams?.home?.name || "TBD",
      awayTeam: item.teams?.away?.name || "TBD",
      homeCode: (item.teams?.home?.name || "HOM").slice(0, 3).toUpperCase(),
      awayCode: (item.teams?.away?.name || "AWY").slice(0, 3).toUpperCase(),
      matchDate: (item.fixture?.date || "").slice(0, 10),
      kickoffAt: item.fixture?.date || null,
      status: "live",
      minute: item.fixture?.status?.elapsed ?? null,
      homeScore: item.goals?.home ?? null,
      awayScore: item.goals?.away ?? null
    }));
  }
}