// Supabase Edge Function scaffold for daily fixture synchronization
Deno.serve(async (req) => {
  if (req.method !== "POST" && req.method !== "GET") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405 });
  }

  const hasProviderKey = Boolean(
    Deno.env.get("FOOTBALL_DATA_API_KEY") ||
    Deno.env.get("API_FOOTBALL_KEY") ||
    Deno.env.get("SPORTMONKS_API_KEY")
  );

  return new Response(
    JSON.stringify({
      job: "daily-sync",
      status: hasProviderKey ? "ready" : "awaiting_provider_secrets",
      executedAt: new Date().toISOString()
    }),
    { headers: { "Content-Type": "application/json" } }
  );
});