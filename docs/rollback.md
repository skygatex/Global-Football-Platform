# Rollback & Recovery Procedures

- **Frontend rollback:** Redeploy the previous verified commit/deployment in Cloudflare Pages.
- **Database safety:** Never delete historical match records during failed syncs. Restore from Supabase point-in-time recovery or automated backups if a bad migration occurs.
- **Provider failover:** Disable a degraded provider via priority/flag settings in `ProviderManager` and verify `scripts/validate-data.js` before resuming imports.