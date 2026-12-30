# Deployment Guide (Windows 11 + VS Code + Supabase + Cloudflare Pages)

1. **Prerequisites:** Install Node.js LTS, Git, and Visual Studio Code on Windows 11.
2. **Database:** Create a Supabase project and run migrations in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_historical_engine.sql`
   - `supabase/migrations/003_admin_audit_and_profiles.sql`
3. **Secrets:** Copy `.env.example` to `.env` locally (never commit `.env`). Configure provider API keys and `SUPABASE_SERVICE_ROLE_KEY` strictly in Edge Function / Worker secrets.
4. **Git & Cloudflare Pages:** Push the repository to GitHub, connect it to Cloudflare Pages, set build command `npm run build`, and publish the root directory.
5. **Scheduled Sync:** Schedule `daily-sync`, `live-sync`, and `historical-import` jobs in UTC using an external scheduler.