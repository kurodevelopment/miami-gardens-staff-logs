# Miami Gardens Staff Logs — Vercel Edition

This edition is designed to run like `kuro-dev-site`:

GitHub -> Vercel -> stafflogsmiamigardens.site

No Caddy.
No Node process kept open on the VPS.
No port 3050.
No Windows web server.

## Hosting architecture

FiveM `mg-logs`
-> HTTPS POST
-> `https://stafflogsmiamigardens.site/api/ingest`
-> Vercel Next.js API route
-> PostgreSQL database

Staff browser
-> Vercel
-> Discord OAuth
-> Miami Gardens role verification
-> dashboard

## Required Vercel environment variables

APP_URL=https://stafflogsmiamigardens.site
DISCORD_CLIENT_ID=1536285556374372402
DISCORD_CLIENT_SECRET=<your Discord client secret>
DISCORD_GUILD_ID=1484805930129293395
SESSION_SECRET=<long random string>
FIVEM_INGEST_API_KEY=<long random string>
DATABASE_URL=<PostgreSQL connection string>

The Miami Gardens role IDs are already included in `.env.example`.

## Discord redirect

In the Discord Developer Portal add:

https://stafflogsmiamigardens.site/api/auth/discord/callback

Note: the Vercel edition uses `/api/auth/discord/callback`, not the old Express `/auth/discord/callback`.

## Database

Use a PostgreSQL database reachable from Vercel, such as Neon, Supabase PostgreSQL, or another managed PostgreSQL provider.

Run `sql/schema.sql` once against that database.

Do NOT use `127.0.0.1` as the database host on Vercel; that would point to the Vercel function itself, not your FiveM VPS.

## Vercel deployment

1. Push this folder to GitHub.
2. Import the GitHub repository in Vercel.
3. Add the environment variables above.
4. Deploy.
5. Add `stafflogsmiamigardens.site` under Vercel Project -> Settings -> Domains.
6. Vercel will tell you exactly which DNS record to set at GoDaddy.
7. Update `fivem/mg-logs/config.lua` with the same `FIVEM_INGEST_API_KEY`.
8. Replace your old `mg-logs` resource with the included Vercel version.

## FiveM usage

Server-side example:

```lua
exports['mg-logs']:CreateLog('staff', {
    action = 'Player Revived',
    message = 'Revived through Miami Gardens Admin Menu',
    actorSource = source,
    targetSource = targetId,
    severity = 'notice'
})
```
