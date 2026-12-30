import { APP_CONFIG } from "./config.js";
import { initTheme, toggleTheme } from "./theme-service.js";
import { getSupabaseClient } from "./supabase-client.js";

const CONFEDERATIONS = [
  { code: "UEFA", region: "Europe" },
  { code: "AFC", region: "Asia" },
  { code: "CAF", region: "Africa" },
  { code: "CONMEBOL", region: "South America" },
  { code: "CONCACAF", region: "North & Central America / Caribbean" },
  { code: "OFC", region: "Oceania" }
];

async function renderCountries() {
  const container = document.getElementById("countriesList");
  if (!container) return;

  const client = await getSupabaseClient();
  let rows = [];
  if (client) {
    const { data } = await client.from("countries").select("id, name_en, iso_code").order("name_en").limit(250);
    rows = data || [];
  }

  container.innerHTML = CONFEDERATIONS.map(
    (c) => `
    <section class="panel" style="margin-bottom:14px;">
      <h2 class="panel-title">${c.region} — ${c.code}</h2>
      <p style="color:var(--text-secondary);font-size:0.85rem;">
        ${rows.length > 0 ? `${rows.length} countries synced in database.` : "Connect Supabase to load synced countries."}
      </p>
    </section>`
  ).join("");
}

async function renderLeagues() {
  const container = document.getElementById("leaguesList");
  if (!container) return;

  const client = await getSupabaseClient();
  if (!client) {
    container.innerHTML = `<div class="panel" style="color:var(--text-secondary);">Data unavailable — Connect Supabase to browse competitions and seasons.</div>`;
    return;
  }

  const { data } = await client.from("competitions").select("id, name_en, type, active").order("name_en").limit(200);
  if (!data || data.length === 0) {
    container.innerHTML = `<div class="panel" style="color:var(--text-secondary);">Data unavailable</div>`;
    return;
  }

  container.innerHTML = data
    .map(
      (comp) => `
      <div class="panel" style="margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;">
        <strong>${comp.name_en}</strong>
        <span style="color:var(--text-secondary);font-size:0.85rem;">${comp.type}</span>
      </div>`
    )
    .join("");
}

initTheme(APP_CONFIG.defaultTheme);
document.getElementById("themeToggleBtn")?.addEventListener("click", toggleTheme);
renderCountries();
renderLeagues();