import test from "node:test";
import assert from "node:assert/strict";
import { calculateTeamStatistics } from "../scripts/calculate-statistics.js";

test("calculateTeamStatistics returns unavailable metrics for empty matches", () => {
  const stats = calculateTeamStatistics([], "team-1");
  assert.equal(stats.matchesPlayed, 0);
  assert.equal(stats.winPercentage, null);
  assert.equal(stats.goalDifference, null);
});

test("calculateTeamStatistics computes verified W/D/L, streaks, and clean sheets", () => {
  const matches = [
    { matchDate: "1970-06-01", homeTeamId: "a", awayTeamId: "b", homeGoals: 2, awayGoals: 0 },
    { matchDate: "1970-06-05", homeTeamId: "c", awayTeamId: "a", homeGoals: 1, awayGoals: 3 },
    { matchDate: "1970-06-10", homeTeamId: "a", awayTeamId: "d", homeGoals: 1, awayGoals: 1 }
  ];
  const stats = calculateTeamStatistics(matches, "a");
  assert.equal(stats.matchesPlayed, 3);
  assert.equal(stats.wins, 2);
  assert.equal(stats.draws, 1);
  assert.equal(stats.losses, 0);
  assert.equal(stats.goalsFor, 6);
  assert.equal(stats.goalsAgainst, 2);
  assert.equal(stats.goalDifference, 4);
  assert.equal(stats.cleanSheets, 1);
  assert.equal(stats.longestWinStreak, 2);
  assert.equal(stats.longestUnbeatenStreak, 3);
});