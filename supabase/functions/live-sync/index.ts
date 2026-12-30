// Supabase Edge Function scaffold for live score synchronization
Deno.serve(async (req) => {
  if (req.method !== "POST" && req.method !== "GET") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405 });
  }

  const intervalSeconds = Number(Deno.env.get("LIVE_POLL_INTERVAL_SECONDS") || "30");

  return new Response(
    JSON.stringify({
      job: "live-sync",
      intervalSeconds,
      executedAt: new Date().toISOString()
    }),
    { headers: { "Content-Type": "application/json" } }
  );
});