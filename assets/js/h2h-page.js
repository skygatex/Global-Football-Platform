import { APP_CONFIG } from "./config.js";
import { initTheme, toggleTheme } from "./theme-service.js";
import { fetchHeadToHead } from "./team-service.js";

async function runComparison() {
  const teamAId = document.getElementById("teamAInput")?.value.trim() || "";
  const teamBId = document.getElementById("teamBInput")?.value.trim() || "";
  const resultEl = document.getElementById("h2hResult");
  if (!resultEl) return;

  if (!teamAId || !teamBId) {
    resultEl.innerHTML = `<div class="panel" style="color:var(--text-secondary);">Enter two team UUIDs from Supabase to compare head-to-head records.</div>`;
    return;
  }

  const { meetings, summary } = await fetchHeadToHead(teamAId, teamBId);
  if (!summary || meetings.length === 0) {
    resultEl.innerHTML = `<div class="panel" style="color:var(--text-secondary);">No recorded meetings found</div>`;
    return;
  }

  resultEl.innerHTML = `
    <div class="panel" style="margin-bottom:14px;">
      <p><strong>Total recorded meetings:</strong> ${summary.totalMeetings}</p>
      <p><strong>Team A wins:</strong> ${summary.teamAWins} | <strong>Draws:</strong> ${summary.draws} | <strong>Team B wins:</strong> ${summary.teamBWins}</p>
      <p><strong>Goals:</strong> ${summary.teamAGoals} - ${summary.teamBGoals}</p>
      <p><strong>First / Last meeting:</strong> ${summary.firstMeeting} — ${summary.lastMeeting}</p>
    </div>
  `;
}

initTheme(APP_CONFIG.defaultTheme);
document.getElementById("themeToggleBtn")?.addEventListener("click", toggleTheme);
document.getElementById("compareBtn")?.addEventListener("click", runComparison);
runComparison();