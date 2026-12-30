export class FootballDataProvider {
  constructor(options = {}) {
    this.name = options.name || "base-provider";
    this.priority = options.priority ?? 100;
    this.enabled = options.enabled ?? true;
    this.rateLimitPerMinute = options.rateLimitPerMinute ?? 30;
  }

  async getCountries() {
    throw new Error(`${this.name}: getCountries() not implemented`);
  }

  async getCompetitions() {
    throw new Error(`${this.name}: getCompetitions() not implemented`);
  }

  async getSeasons(competitionId) {
    throw new Error(`${this.name}: getSeasons(${competitionId}) not implemented`);
  }

  async getTeams(competitionId, season) {
    throw new Error(`${this.name}: getTeams(${competitionId}, ${season}) not implemented`);
  }

  async getFixtures(params = {}) {
    throw new Error(`${this.name}: getFixtures() not implemented`);
  }

  async getLiveMatches() {
    throw new Error(`${this.name}: getLiveMatches() not implemented`);
  }

  async getMatchEvents(matchId) {
    throw new Error(`${this.name}: getMatchEvents(${matchId}) not implemented`);
  }

  async getMatchStatistics(matchId) {
    throw new Error(`${this.name}: getMatchStatistics(${matchId}) not implemented`);
  }

  async getStandings(competitionId, season) {
    throw new Error(`${this.name}: getStandings(${competitionId}, ${season}) not implemented`);
  }
}