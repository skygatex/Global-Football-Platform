/**
 * Computes historical team statistics strictly from verified stored matches.
 * Never invents missing metrics; returns null for unavailable derived ratios.
 */
export function calculateTeamStatistics(matches = [], teamId) {
  if (!Array.isArray(matches) || matches.length === 0 || !teamId) {
    return {
      isRecordedEstimate: true,
      dateRangeStart: null,
      dateRangeEnd: null,
      matchesPlayed: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      goalDifference: null,
      cleanSheets: null,
      winPercentage: null,
      avgGoalsPerMatch: null,
      longestWinStreak: 0,
      longestUnbeatenStreak: 0
    };
  }

  const sorted = [...matches].sort((a, b) => String(a.matchDate).localeCompare(String(b.matchDate)));
  let wins = 0;
  let draws = 0;
  let losses = 0;
  let goalsFor = 0;
  let goalsAgainst = 0;
  let scoredMatches = 0;
  let cleanSheets = 0;
  let currentWinStreak = 0;
  let longestWinStreak = 0;
  let currentUnbeaten = 0;
  let longestUnbeatenStreak = 0;

  for (const m of sorted) {
    const isHome = m.homeTeamId === teamId;
    const gf = isHome ? m.homeGoals : m.awayGoals;
    const ga = isHome ? m.awayGoals : m.homeGoals;
    if (gf === null || gf === undefined || ga === null || ga === undefined) continue;

    scoredMatches += 1;
    goalsFor += gf;
    goalsAgainst += ga;
    if (ga === 0) cleanSheets += 1;

    if (gf > ga) {
      wins += 1;
      currentWinStreak += 1;
      currentUnbeaten += 1;
      longestWinStreak = Math.max(longestWinStreak, currentWinStreak);
      longestUnbeatenStreak = Math.max(longestUnbeatenStreak, currentUnbeaten);
    } else if (gf === ga) {
      draws += 1;
      currentWinStreak = 0;
      currentUnbeaten += 1;
      longestUnbeatenStreak = Math.max(longestUnbeatenStreak, currentUnbeaten);
    } else {
      losses += 1;
      currentWinStreak = 0;
      currentUnbeaten = 0;
    }
  }

  return {
    isRecordedEstimate: true,
    dateRangeStart: sorted[0]?.matchDate || null,
    dateRangeEnd: sorted[sorted.length - 1]?.matchDate || null,
    matchesPlayed: scoredMatches,
    wins,
    draws,
    losses,
    goalsFor,
    goalsAgainst,
    goalDifference: scoredMatches > 0 ? goalsFor - goalsAgainst : null,
    cleanSheets: scoredMatches > 0 ? cleanSheets : null,
    winPercentage: scoredMatches > 0 ? Number(((wins / scoredMatches) * 100).toFixed(2)) : null,
    avgGoalsPerMatch: scoredMatches > 0 ? Number((goalsFor / scoredMatches).toFixed(2)) : null,
    longestWinStreak,
    longestUnbeatenStreak
  };
}