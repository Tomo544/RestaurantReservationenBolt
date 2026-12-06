# Project memory

## Product intent & audience

- Full-stack restaurant reservation platform (Vite + React): public restaurant listings, detail pages with booking forms, reservation database, per-restaurant admin dashboards behind secure auth.
- Two user roles: public guests making reservations (no guest accounts); restaurant admins viewing/managing only their own restaurant's reservations.
- Deployed preview: `https://restaurant-reservati-10gv.bolt.host`.
- User wants full technical documentation for traceability; `DOCUMENTATION.md` created in-repo for that purpose.
- User is exploring GitHub export of the project files.

## Brand personality & voice

- User communicates in German (assistant replies in German); Switzerland-oriented content (Kreuzlingen, Zermatt, Genf, Lugano, Bern, Basel, Zürich, Luzern, Winterthur, Root).
- Product/UX language polite and service-oriented ("Reservation", "Anfrage bestätigen/ablehnen").

## Visual design & UX direction

- Multi-step guided flows preferred: login → dashboard; guest flow via restaurant detail page → reservation → appears in admin dashboard.
- Dashboards: summary stat metrics on top plus a manageable list of reservation requests (confirm / reject / delete actions).

## Decisions, constraints & rationale

- Architecture: React 18 + TypeScript + Vite + Tailwind + React Router + Lucide; **no custom backend** — Supabase (PostgreSQL + Auth + auto-generated API) called directly from the frontend.
- Repo structure: frontend in `src/` (pages: listing, detail, login, dashboard; reservation form, auth state, DB client, types); backend as SQL migrations in `supabase/migrations/` (5 files: tables, RLS policies, seed of 10 demo restaurants).
- DB: PostgreSQL on Supabase Cloud (free tier). Tables `restaurants` and `reservations` (1:n via FK, cascade on restaurant delete); auth users in Supabase-managed tables.
- Auth: Supabase Auth email/password, signed-token sessions with auto-refresh. Data isolation enforced at DB level via RLS: reservation readable only by admin whose account email matches the restaurant's `owner_email`; `anon` can insert but not read reservations; admins may only update the status column.
- Env vars: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (values in `.env`, git-ignored; `.env.example` template added). `service_role` key and DB connection string used nowhere in the app; managed only in Supabase Dashboard. Passwords stored as bcrypt hashes.
- Seeded demo data: 10 Swiss restaurants, one admin account each (e.g. `admin@haus-bodensee.ch`), shared demo password `Demo2026!`.
- Export path: Bolt GitHub integration (auto-sync on save, starts private) or ZIP download. `.gitignore` excludes credentials.
- Self-controlled parts: frontend code, DB schema + RLS (migrations), content/accounts and rotatable keys (Supabase Dashboard); only site hosting runs via Bolt but code is portable.

## Open questions & assumptions

- Whether demo accounts/passwords should be replaced by a real registration/onboarding flow for restaurants.
- Whether the GitHub repository should be made public (starts private).
- Future needs not yet requested: multi-restaurant (super) admin role; self-hosting instead of bolt.host.