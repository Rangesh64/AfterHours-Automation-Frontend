# Production deployment

Production website: https://www.afterhoursautomation.in/ (apex redirects to www).

Cloudflare Workers Builds deploys the `main` branch to Worker `afterhours-production-candidate`. Both custom domains are defined in `wrangler.jsonc`. Preview builds are disabled. Build: `node prepare-cloudflare.mjs && node test-cloudflare.mjs`. Deploy: `npx --yes wrangler@4.177.0 deploy --config wrangler.jsonc --name afterhours-production-candidate`. No deployment credentials belong in source control. Cloudflare manages the native build credential.

Render continues to host the Node API; Supabase continues to provide the database. Do not migrate or modify unrelated voice, mail, or n8n services as part of frontend changes. The old Vercel project is a disconnected rollback snapshot, not an active production deployment.

Before changing production, run the build and regression command locally. Verify HTTPS, canonical redirects, exact static content, client sign-in/out, restricted dashboard headers and backend health after deployment. Use Cloudflare's version rollback for frontend regressions. The independently verified cutover is recorded in GitHub Actions run 51976978739 and PR #6.

Never commit API tokens, customer records, database backups, or production environment files.
