import { FootballDataProvider } from "../base-provider.js";

export class FootballDataOrgAdapter extends FootballDataProvider {
  constructor(options = {}) {
    super({
      name: "football-data.org",
      priority: options.priority ?? 10,
      enabled: options.enabled ?? true,
      rateLimitPerMinute: options.rateLimitPerMinute ?? 10
    });
    this.apiKey = options.apiKey || "";
    this.baseUrl = options.baseUrl || "https://api.football-data.org/v4";
  }

  async request(path) {
    if (!this.apiKey) {
      throw new Error("FOOTBALL_DATA_API_KEY is missing on server");
    }
    const res = await fetch(`${this.baseUrl}${path}`, {
      headers: { "X-Auth-Token": this.apiKey }
    });
    if (!res.ok) {
      const err = new Error(`football-data.org HTTP ${res.status}`);
      err.status = res.status;
      throw err;
    }
    return res.json();
  }

  async getCompetitions() {
    const data = await this.request("/competitions");
    return (data.competitions || []).map((c) => ({
      externalId: String(c.id),
      provider: this.name,
      name: c.name,
      country: c.area?.name || "International",
      type: c.type?.toLowerCase() || "league",
      logo: c.emblem || null
    }));
  }

  async getFixtures({ dateFrom, dateTo } = {}) {
    const query = new URLSearchParams();
    if (dateFrom) query.set("dateFrom", dateFrom);
    if (dateTo) query.set("dateTo", dateTo);
    const suffix = query.toString() ? `?${query.toString()}` : "";
    const data = await this.request(`/matches${suffix}`);
    return (data.matches || []).map((m) => ({
      externalId: String(m.id),
      provider: this.name,
      country: m.area?.name || "International",
      competition: m.competition?.name || "Competition",
      homeTeam: m.homeTeam?.name || "TBD",
      awayTeam: m.awayTeam?.name || "TBD",
      homeCode: m.homeTeam?.tla || "HOM",
      awayCode: m.awayTeam?.tla || "AWY",
      matchDate: (m.utcDate || "").slice(0, 10),
      kickoffAt: m.utcDate || null,
      status: (m.status || "SCHEDULED").toLowerCase(),
      minute: m.minute ?? null,
      homeScore: m.score?.fullTime?.home ?? m.score?.halfTime?.home ?? null,
      awayScore: m.score?.fullTime?.away ?? m.score?.halfTime?.away ?? null
    }));
  }

  async getLiveMatches() {
    const matches = await this.getFixtures();
    return matches.filter((m) => ["in_play", "paused", "live"].includes(m.status));
  }

  async getStandings(competitionId) {
    const data = await this.request(`/competitions/${competitionId}/standings`);
    const table = data.standings?.[0]?.table || [];
    return table.map((row) => ({
      position: row.position,
      team: row.team?.name,
      played: row.playedGames,
      points: row.points
    }));
  }
}