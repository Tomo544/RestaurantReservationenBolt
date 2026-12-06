/*
# Create restaurants and reservations tables

1. New Tables
- `restaurants`: Swiss restaurant listings for the public catalogue.
  - `id` (uuid, primary key, default gen_random_uuid())
  - `slug` (text, unique, not null) — URL-friendly identifier used by detail pages
  - `name` (text, not null)
  - `description` (text, not null) — long text shown on the detail page
  - `short_description` (text, not null) — one-liner shown on cards
  - `cuisine` (text, not null) — kitchen type (e.g. "Schweizer Klassik")
  - `city` (text, not null)
  - `address` (text, not null)
  - `image_url` (text, not null) — hero photo shown on cards and detail pages
  - `price_level` (integer, not null, 1-3) — CHF symbols
  - `owner_email` (text, not null) — e-mail of the admin account that manages this restaurant
  - `created_at` (timestamptz, default now())
- `reservations`: guest bookings submitted through the public form.
  - `id` (uuid, primary key, default gen_random_uuid())
  - `restaurant_id` (uuid, not null, foreign key to restaurants, on delete cascade)
  - `guest_name`, `guest_email`, `guest_phone` (text, not null)
  - `guests` (integer, not null) — party size
  - `date` (date, not null), `time` (time, not null)
  - `notes` (text, nullable) — remarks from the guest
  - `status` (text, not null, default 'pending', check in 'pending'|'confirmed'|'declined')
  - `created_at` (timestamptz, default now())

2. Security
- Enable RLS on both tables.
- Public read access to restaurants (the catalogue is public) via anon+authenticated SELECT policy.
- Public insert into reservations (any visitor can book) with a strict WITH CHECK limiting columns.
- Reservations: NO public select/update/delete — only the service role and authenticated owners (policies in a follow-up migration) can read them.
- Grants: SELECT on restaurants to anon+authenticated; INSERT on reservations to anon+authenticated; service_role gets full access.

3. Notes
- Restaurant admins are linked to restaurants by matching `auth.users.email` to `restaurants.owner_email` (enforced in the follow-up RLS policies migration).
- This migration is idempotent (IF NOT EXISTS / DROP POLICY IF EXISTS).
*/

CREATE TABLE IF NOT EXISTS restaurants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  description text NOT NULL,
  short_description text NOT NULL,
  cuisine text NOT NULL,
  city text NOT NULL,
  address text NOT NULL,
  image_url text NOT NULL,
  price_level integer NOT NULL DEFAULT 2 CHECK (price_level >= 1 AND price_level <= 3),
  owner_email text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS reservations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  guest_name text NOT NULL,
  guest_email text NOT NULL,
  guest_phone text NOT NULL,
  guests integer NOT NULL CHECK (guests >= 1 AND guests <= 30),
  date date NOT NULL,
  time time NOT NULL,
  notes text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','declined')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS reservations_restaurant_idx ON reservations (restaurant_id);
CREATE INDEX IF NOT EXISTS reservations_date_idx ON reservations (date);

ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE reservations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "restaurants_public_select" ON restaurants;
CREATE POLICY "restaurants_public_select"
ON restaurants FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "reservations_public_insert" ON reservations;
CREATE POLICY "reservations_public_insert"
ON reservations FOR INSERT
TO anon, authenticated
WITH CHECK (
  restaurant_id IS NOT NULL
  AND guest_name IS NOT NULL
  AND guest_email IS NOT NULL
  AND guest_phone IS NOT NULL
  AND status = 'pending'
);

GRANT SELECT ON restaurants TO anon, authenticated;
GRANT INSERT ON reservations TO anon, authenticated;
GRANT ALL ON restaurants TO service_role;
GRANT ALL ON reservations TO service_role;