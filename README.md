# FlatRadar NCR

Fully furnished 1 BHK rentals in Noida and Greater Noida. Next App Router, TypeScript, Tailwind, MapLibre with OpenFreeMap and OpenStreetMap, Recharts, PostgreSQL with PostGIS.

## Run
Use Node 24. From the project folder run npm ci, then npm run dev. Open http://localhost:3000. For production run npm run build and npm start. Directory mode uses source-linked rental ads. Synthetic examples are isolated on /demo and excluded from the rental API. No sign-in needed. WebGL and internet access are needed for the interactive basemap. No map token required.

Run npm test, npm run lint and npx tsc --noEmit. With the production server listening on 127.0.0.1 port 3000 and Chrome installed, run npx playwright test. Browser tests assume directory mode.

## Database
The Mumbai project cpszvusoodkrtsjhuraz already has the migration applied through SQL Editor. Do not reapply it. For a fresh Supabase database run supabase/migrations/202612250001_radar.sql once. All application tables use RLS with browser roles denied. Only the server uses postgres.js. A public key and service role key are unnecessary for this direct SQL path.

Copy .env.example to .env.local. In Supabase Connect choose the pooled Postgres URI and supply a URL-encoded password from secure storage. If unavailable reset the new project password in the dashboard. Set DATABASE_URL server-side with certificate verification, DATA_MODE=production and ADMIN_SECRET to a password-manager-generated random 32-byte value. Never put these in NEXT_PUBLIC variables. Leave ADMIN_SECRET unset to disable admin. Use HTTPS. /admin accepts the secret in memory and logs authenticated actions. Production without a database URL shows zero records. Verify /api/properties and /admin before importing. Test with a separate staging project before real imports.

## Imports
Use only contracts permitting publication. Admin imports accept a JSON array or UTF-8 CSV with headers. The exact schema is in lib/model.ts. Required fields include title, sourceId (string), city, locality, state (Uttar Pradesh), type (Flat or Apartment), bhk (1), transaction (Rent), furnishing (Fully furnished), currency (INR), rent (positive). Use JSON arrays for amenities, images and coords even in CSV. Coordinates require [longitude,latitude], accuracy and coordinateSource. Submit only verified building matches as Verified building. Leave unknowns blank. Supply exact HTTPS detail URLs in url and only authorized media and text. Never include personal contact data or demonstration records. Source names should be unique short ASCII identifiers. Invalid rows reject the batch.

Set FEEDS_JSON to an array of objects with source, url and optional token. Each endpoint must provide a complete licensed snapshot, permit daily GET requests and accept bearer authentication if needed. Never configure a paginated or partial endpoint. New configured feeds default enabled. The five locked providers have no implemented portal collectors. One transaction per source, retries for network and server failures, no retries on access denials. Missing records age only after a successful snapshot. Empty snapshots fail closed. Check logs and review duplicate candidates before relying on cross-source merges.

## Release
Import the private repository on Vercel Hobby with Next.js defaults and main as production. Use DATA_MODE=directory for the rental directory. Configure the server variables above in Vercel and redeploy to switch to authorized records. Set NEXT_PUBLIC_SITE_URL to the final domain if needed. In GitHub Actions secrets add DATABASE_URL and FEEDS_JSON. Run Daily authorized imports manually and verify /sources. Scheduled at 00:30 UTC, execution time may vary. Dynamic pages read on request and API cache lifetime is 60 seconds. No webhook secret is required. No feeds means no successful sync.

See PROJECT_STATUS.md and docs/sources.md for limits. To test the deployed site, set PLAYWRIGHT_BASE_URL to https://flatradar-ncr.vercel.app before running npx playwright test. Leave it unset to test localhost.
