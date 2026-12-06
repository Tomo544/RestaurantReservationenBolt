/*
# Tighten table grants to least privilege

1. Purpose
- The Data API grants on `restaurants` and `reservations` were table-wide
  (SELECT/INSERT/UPDATE/DELETE for anon+authenticated). They are now reduced
  to exactly what the app performs; RLS stays as the row filter.

2. Security changes
- `restaurants`: SELECT only for anon + authenticated (catalogue is public).
- `reservations`:
  - anon: INSERT only (public booking form), column-restricted to the
    guest-supplied columns — `status` and `restaurant_id` cannot be tampered
    with beyond the INSERT policy (status must be 'pending').
  - authenticated: SELECT + DELETE (table-level), UPDATE restricted to the
    `status` column only (admins confirm/decline, cannot rewrite guest data).
- service_role keeps full access for backend jobs.

3. Notes
- No policy changes; only privilege grants.
*/

REVOKE ALL ON restaurants FROM anon, authenticated;
GRANT SELECT ON restaurants TO anon, authenticated;

REVOKE ALL ON reservations FROM anon, authenticated;
GRANT INSERT (restaurant_id, guest_name, guest_email, guest_phone, guests, date, time, notes) ON reservations TO anon, authenticated;
GRANT SELECT ON reservations TO authenticated;
GRANT UPDATE (status) ON reservations TO authenticated;
GRANT DELETE ON reservations TO authenticated;

GRANT ALL ON restaurants TO service_role;
GRANT ALL ON reservations TO service_role;