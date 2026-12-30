export function validateMatchRecord(record) {
  const errors = [];
  if (!record || typeof record !== "object") {
    return { valid: false, errors: ["Record must be an object"] };
  }
  if (!record.homeTeam || !record.awayTeam) {
    errors.push("Missing homeTeam or awayTeam");
  }
  if (record.homeTeam && record.awayTeam && record.homeTeam === record.awayTeam) {
    errors.push("Home team and away team cannot be identical");
  }
  if (!record.matchDate || !/^\d{4}-\d{2}-\d{2}$/.test(record.matchDate)) {
    errors.push("Invalid matchDate (expected YYYY-MM-DD)");
  }
  if (record.homeScore !== null && record.homeScore !== undefined && record.homeScore < 0) {
    errors.push("Negative homeScore is invalid");
  }
  if (record.awayScore !== null && record.awayScore !== undefined && record.awayScore < 0) {
    errors.push("Negative awayScore is invalid");
  }
  return { valid: errors.length === 0, errors };
}

if (process.argv[1]?.endsWith("validate-data.js")) {
  const sample = { homeTeam: "Arsenal", awayTeam: "Liverpool", matchDate: "2026-12-31", homeScore: 2, awayScore: 1 };
  const result = validateMatchRecord(sample);
  console.log("Validation check:", result);
}