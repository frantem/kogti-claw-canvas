# Project rules

- Per-page `<head>` data (title, description, canonical) for public routes lives in `src/lib/seoPages.ts`; pages read it via react-helmet and the `kogti-route-html` plugin in `vite.config.ts` writes `dist/<route>/index.html` from it. Why: the site is a static SPA on the owner's nginx, and crawlers must see a per-route canonical without running JS.
- A new public route needs four edits: `src/App.tsx`, `src/lib/seoPages.ts`, `public/sitemap.xml`, and the route list in `deploy/nginx.example.conf`. Why: nginx returns 404 for any path not listed.
- The owner deploys with `npm ci` on their server, so `package-lock.json` must be regenerated (`npm install --package-lock-only`) after any dependency change. Why: an out-of-sync lockfile breaks the production build.
- Section navigation goes through `<Link to="/#id">` and `ScrollManager`/`scrollToSection`; never call `scrollIntoView` directly. Why: home sections mount lazily and shift height, so a plain scroll misses.
- vitest is pinned to v3 and `@testing-library/jest-dom` to v6. Why: the project is on Vite 5; newer majors require a newer Vite.
- Public settings use an explicit key allowlist; catalog reads require an in-stock parent, and storage writes require authenticated ownership. Why: public content stays accessible without exposing private settings or permitting cross-user file changes.
- Run `src/test/securityPolicies.sql` with the Supabase read-query tool after changing these policies. Why: it evaluates installed rules against allowed and forbidden sample rows without altering live data.
- Guests of the loyalty card have no accounts: the browser reaches loyalty data only through the `loyalty_check_in` and `loyalty_get_card` database functions, and the `loyalty_*` tables stay admin-only. Why: the tables hold guests' phone numbers.
- The stamp and discount rule lives in `src/lib/loyalty.ts` (tested in `src/test/loyalty.test.ts`); the database only counts visits and enforces the pause between stamps. Why: one place to change the rule, shared by the guest card and the admin list.
- A first request that changes data on page load (the tag scan on `/card`) runs through `useQuery`, not `useMutation` in an effect. Why: React StrictMode remounts drop the mutation result and the page hangs on loading.
- Service routes that must open but stay out of search (`/auth`, `/admin`, `/card`) need only `src/App.tsx` with `<NoIndex />` and the noindex route list in `deploy/nginx.example.conf`. Why: they have no SEO data or sitemap entry.
