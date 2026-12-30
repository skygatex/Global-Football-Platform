import { FootballDataProvider } from "../base-provider.js";

export class SportmonksAdapter extends FootballDataProvider {
  constructor(options = {}) {
    super({
      name: "sportmonks",
      priority: options.priority ?? 30,
      enabled: options.enabled ?? false,
      rateLimitPerMinute: options.rateLimitPerMinute ?? 60
    });
    this.apiToken = options.apiToken || "";
    this.baseUrl = options.baseUrl || "https://api.sportmonks.com/v3/football";
  }

  async getLiveMatches() {
    if (!this.apiToken) throw new Error("SPORTMONKS_API_KEY is missing on server");
    const res = await fetch(`${this.baseUrl}/livescores/inplay?api_token=${encodeURIComponent(this.apiToken)}`);
    if (!res.ok) throw new Error(`sportmonks HTTP ${res.status}`);
    const data = await res.json();
    return (data.data || []).map((m) => ({
      externalId: String(m.id),
      provider: this.name,
      country: "International",
      competition: m.league?.name || "Competition",
      homeTeam: m.participants?.[0]?.name || "Home",
      awayTeam: m.participants?.[1]?.name || "Away",
      homeCode: "HOM",
      awayCode: "AWY",
      matchDate: (m.starting_at || "").slice(0, 10),
      kickoffAt: m.starting_at || null,
      status: "live",
      minute: null,
      homeScore: null,
      awayScore: null
    }));
  }
}