import { getSupabaseClient } from "./supabase-client.js";
import { calculateTeamStatistics } from "../../scripts/calculate-statistics.js";

export async function fetchTeamProfile(teamId) {
  const client = await getSupabaseClient();
  if (!client || !teamId) {
    return {
      team: null,
      matches: [],
      stats: calculateTeamStatistics([], null),
      source: "unconfigured"
    };
  }

  const { data: team } = await client
    .from("teams")
    .select("id, name_en, short_name, team_type, founded_year, active, countries(name_en)")
    .eq("id", teamId)
    .maybeSingle();

  const { data: matches } = await client
    .from("matches")
    .select(`
      id,
      match_date,
      status,
      home_team_id,
      away_team_id,
      competitions(name_en),
      home_team:teams!matches_home_team_id_fkey(name_en),
      away_team:teams!matches_away_team_id_fkey(name_en),
      match_scores(home_fulltime, away_fulltime)
    `)
    .or(`home_team_id.eq.${teamId},away_team_id.eq.${teamId}`)
    .order("match_date", { ascending: false })
    .limit(500);

  const normalizedMatches = (matches || []).map((m) => {
    const score = Array.isArray(m.match_scores) ? m.match_scores[0] : m.match_scores;
    return {
      id: m.id,
      matchDate: m.match_date,
      status: m.status,
      competition: m.competitions?.name_en || "Data unavailable",
      homeTeamId: m.home_team_id,
      awayTeamId: m.away_team_id,
      homeTeam: m.home_team?.name_en || "Data unavailable",
      awayTeam: m.away_team?.name_en || "Data unavailable",
      homeGoals: score?.home_fulltime ?? null,
      awayGoals: score?.away_fulltime ?? null
    };
  });

  const stats = calculateTeamStatistics(normalizedMatches, teamId);
  return { team, matches: normalizedMatches, stats, source: "supabase" };
}

export async function fetchHeadToHead(teamAId, teamBId) {
  const client = await getSupabaseClient();
  if (!client || !teamAId || !teamBId || teamAId === teamBId) {
    return { meetings: [], summary: null, source: "unconfigured" };
  }

  const { data } = await client
    .from("matches")
    .select(`
      id,
      match_date,
      home_team_id,
      away_team_id,
      competitions(name_en),
      home_team:teams!matches_home_team_id_fkey(name_en),
      away_team:teams!matches_away_team_id_fkey(name_en),
      match_scores(home_fulltime, away_fulltime)
    `)
    .or(
      `and(home_team_id.eq.${teamAId},away_team_id.eq.${teamBId}),and(home_team_id.eq.${teamBId},away_team_id.eq.${teamAId})`
    )
    .order("match_date", { ascending: false });

  const meetings = data || [];
  if (meetings.length === 0) {
    return { meetings: [], summary: null, source: "supabase" };
  }

  let teamAWins = 0;
  let teamBWins = 0;
  let draws = 0;
  let teamAGoals = 0;
  let teamBGoals = 0;

  for (const m of meetings) {
    const score = Array.isArray(m.match_scores) ? m.match_scores[0] : m.match_scores;
    const hg = score?.home_fulltime;
    const ag = score?.away_fulltime;
    if (hg === null || hg === undefined || ag === null || ag === undefined) continue;

    const aGoals = m.home_team_id === teamAId ? hg : ag;
    const bGoals = m.home_team_id === teamBId ? hg : ag;
    teamAGoals += aGoals;
    teamBGoals += bGoals;

    if (aGoals > bGoals) teamAWins += 1;
    else if (bGoals > aGoals) teamBWins += 1;
    else draws += 1;
  }

  return {
    meetings,
    summary: {
      totalMeetings: meetings.length,
      teamAWins,
      teamBWins,
      draws,
      teamAGoals,
      teamBGoals,
      lastMeeting: meetings[0]?.match_date || "Data unavailable",
      firstMeeting: meetings[meetings.length - 1]?.match_date || "Data unavailable"
    },
    source: "supabase"
  };
}