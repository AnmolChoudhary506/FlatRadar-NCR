# FlatRadar NCR delivery report · 25 December 2026

[Local website](http://127.0.0.1:3000) · [Private repository](https://github.com/AnmolChoudhary506/FlatRadar-NCR) · [Supabase](https://supabase.com/dashboard/project/cpszvusoodkrtsjhuraz)

## Implementation
1. Initialized main and installed dependencies under Node 24 on Windows.
2–5. Built dark responsive homepage, URL filters, sorted and paginated explorer, MapLibre map, details, move-in totals, local saved homes and comparison. Demo has 16 synthetic homes, generated images and illustrative area markers.
6–9. Added server APIs, SQL, authorized JSON/CSV import, duplicate scoring, price history and GitHub Actions. Mumbai free project created via a new free personal organization. SQL Editor applied migration. Verified 11 RLS-protected tables, five disabled sources and a successful PostGIS intersection. Project credentials generated inside Supabase were not exported. The Next app and Actions have no database connection yet.
10. Added Recharts dashboard and secret-protected admin interface. Admin disabled without server configuration.
11. Lint, TypeScript, seven Vitest tests and six Chrome Playwright tests passed locally. Browser coverage includes route responses, denied admin API, filters, pagination, empty results, sorting, saved state, comparison, map canvas and toggle, grouped popup, bounds search and mobile navigation. Fixed initial marker sizing and click propagation failures. No production feed, authenticated admin, database round-trip through the app, exact source redirect or actual extrusion height was run.
12. Production build passed. Pushed main to private GitHub. Vercel recognized Next.js and the private repo. After identity verification, [the public demo](https://flatradar-ncr.vercel.app/) deployed on Vercel Hobby from main at 49d0381. All six Playwright tests passed against the public URL, including map popup and bounds, search, saved homes, comparison, admin denial and mobile navigation.

## Data and limitations
Zero real listings or connected listing platforms. See docs/sources.md. Daily workflow is defined for 06:00 IST and manual dispatch. No live sync has run. Configure secrets per README. Do not enable production until operator access, feed rights, geographic quality and cost limits have been verified.

The MVP uses custom Tailwind controls instead of shadcn components. Listings and map groups are filtered in memory for the UI. API bounds use PostGIS. A regional bounding box and names do not establish municipal boundaries. Metro labels depend on available tile attributes. Card hover and selected building styling need further browser coverage. Comparison highlights minimum rent only. SQL lookup tables for societies, amenities and localities are reserved for deeper normalization. Large imports, overlapping source availability, multi-source status ageing, persistence of manual edits on refresh and rate limiting across server instances require further work. Admin uses a shared server secret, not per-person accounts. Exact source rights, live analytics and subsequent automatic redeployments are unverified.
## External rental directory update
Added /rentals and homepage entry points for 16 recent publicly indexed Housing.com ad links, 10 in Noida and 6 in Greater Noida. This is a link directory, separate from the demo inventory and unavailable licensed feed. No confirmed availability or unique flat count. External page access was limited, so source dates and matching rely on indexed results. Links expire after 21 days by source date. A local daily 06:00 IST search task was scheduled for this workspace. Publication requires computer access, clean Git state, authenticated push and a successful Vercel deployment. First scheduled run pending. Local lint, tsc, build, eight unit tests and seven Chrome tests passed.

## Rental map and additional listings
Reproduced the production vector worker failure in Chrome. The build now serves its matching worker locally. Added Leaflet fallback for failed WebGL and a separate street map on /rentals. /map shows external ads grouped by approximate area, with price demos retained at /map?demo=1. Added 57 more distinct Housing.com ad URLs for a total of 73 on 25 December (55 Noida, 18 Greater Noida). Indexed ads can expire, overlap or be inaccurate. No confirmed apartment positions or availability. Map references are in docs/map.md. Tests passed locally including lint, TypeScript, production build, eight unit tests and ten Playwright checks covering worker tiles, fallback and mobile map links.
Renamed the website to 1 bhk flat for Ankit bhai. Local production build, lint, TypeScript, 8 unit tests and 10 browser tests passed.
Added Browse flats by area on home and rentals with counts from unexpired external ads and exact city/locality filters. Local lint, types, build, eight unit tests and eleven browser tests passed.
Monthly asking rent added to all 73 external ads using the indexed rent field for each exact source URL. Cards, previews and map popups display INR per month. Future missing prices will be marked unavailable. Daily search updated. Local build, lint, TypeScript, eight unit tests and twelve Chrome tests passed.
Added cost and property detail panels for 73 rental ads, including 23 listed maintenance amounts. Missing fees yield partial estimates. Daily search updated. Local production build, type check, lint, nine Vitest and thirteen Chrome tests passed.

## 2026-12-25 Satellite maps and rental directory
Both maps support EOX satellite imagery. Sample properties are test fixtures only. Retired links redirect to rentals. Local API returned 73 distinct Housing.com links. Availability remains unverified. Local lint, type checks, production build, 9 unit tests and 15 browser tests passed.

Restored 16 labelled examples at /demo only. Build, lint, typecheck and 9 unit tests passed. 15 of 16 browser checks passed initially. Both map checks passed after updating the assertion to allow the Demo navigation link.

Added highlighted homepage dedication. Production build, lint, type checks, 9 unit tests and 17 browser tests passed including 360px and 1440px dedication checks.
