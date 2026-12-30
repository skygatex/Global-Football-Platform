import { APP_CONFIG } from "../config.js";
import { initTheme, toggleTheme } from "../theme-service.js";
import { getSupabaseClient, isSupabaseConfigured } from "../supabase-client.js";

async function checkAdminSession() {
  const gateEl = document.getElementById("authGateMessage");
  const dashEl = document.getElementById("adminWorkspace");
  const userLabel = document.getElementById("adminUserLabel");

  if (!isSupabaseConfigured()) {
    if (gateEl) {
      gateEl.textContent =
        "Supabase is not configured yet. Add PUBLIC_SUPABASE_URL and PUBLIC_SUPABASE_ANON_KEY in config/deployment before enabling admin sign-in.";
    }
    if (dashEl) dashEl.style.display = "none";
    return;
  }

  const client = await getSupabaseClient();
  const { data: sessionData } = await client.auth.getSession();
  const user = sessionData?.session?.user;

  if (!user) {
    if (gateEl) gateEl.textContent = "Sign in with an authorized Supabase account to access /admin/.";
    if (dashEl) dashEl.style.display = "none";
    return;
  }

  const { data: profile } = await client
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") {
    if (gateEl) gateEl.textContent = "Access denied: administrator role required.";
    if (dashEl) dashEl.style.display = "none";
    return;
  }

  if (gateEl) gateEl.style.display = "none";
  if (dashEl) dashEl.style.display = "block";
  if (userLabel) userLabel.textContent = `${user.email} (${profile.role})`;
}

async function handleSignIn(e) {
  e.preventDefault();
  const statusEl = document.getElementById("authStatus");
  const email = document.getElementById("adminEmail")?.value.trim();
  const password = document.getElementById("adminPassword")?.value || "";

  if (!isSupabaseConfigured()) {
    if (statusEl) statusEl.textContent = "Configure Supabase first.";
    return;
  }

  const client = await getSupabaseClient();
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) {
    if (statusEl) statusEl.textContent = error.message;
    return;
  }
  if (statusEl) statusEl.textContent = "Signed in.";
  await checkAdminSession();
}

function renderImportPreview() {
  const startYear = Math.max(1960, Number(document.getElementById("importStartYear")?.value || 1960));
  const endYear = Number(document.getElementById("importEndYear")?.value || new Date().getFullYear());
  const phase = document.getElementById("importPhase")?.value || "A";
  const provider = document.getElementById("importProvider")?.value || "football-data.org";

  const out = document.getElementById("importCommandOutput");
  if (out) {
    out.textContent = `npm run import:history -- --start-year ${startYear} --end-year ${endYear} --phase ${phase} --provider ${provider}`;
  }
}

initTheme(APP_CONFIG.defaultTheme);
document.getElementById("themeToggleBtn")?.addEventListener("click", toggleTheme);
document.getElementById("adminLoginForm")?.addEventListener("submit", handleSignIn);
document.getElementById("buildImportCmdBtn")?.addEventListener("click", renderImportPreview);

renderImportPreview();
checkAdminSession();