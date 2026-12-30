import { APP_CONFIG } from "./config.js";

let cachedClient = null;

export function isSupabaseConfigured() {
  return Boolean(APP_CONFIG.supabaseUrl && APP_CONFIG.supabaseAnonKey);
}

export async function getSupabaseClient() {
  if (!isSupabaseConfigured()) return null;
  if (cachedClient) return cachedClient;

  const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
  cachedClient = createClient(APP_CONFIG.supabaseUrl, APP_CONFIG.supabaseAnonKey);
  return cachedClient;
}