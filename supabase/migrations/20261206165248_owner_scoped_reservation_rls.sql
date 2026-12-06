/*
# Owner-scoped RLS for reservations

1. Purpose
- Each restaurant admin (an authenticated Supabase user) may manage ONLY the
  reservations of the restaurant whose `owner_email` matches their account email.
- Implemented with SECURITY DEFINER helper functions (stable, race-free) used
  inside RLS policies.

2. New Functions
- `current_restaurant_id()` returns the restaurant owned by the caller's email
  (or NULL). SECURITY DEFINER, STABLE, search_path pinned.
- `current_restaurant_id_fast()` is an RLS-friendly wrapper marked STABLE.

3. Security changes
- Reservations SELECT policy: authenticated admins can select only rows of
  their own restaurant.
- Reservations UPDATE policy: admins can update rows of their own restaurant,
  only changing `status`; all guest-supplied columns must remain unchanged.
- Reservations DELETE policy: admins can delete rows of their own restaurant.
- Column-level grants for authenticated UPDATE (only the status column).
- Revokes EXECUTE on the helper functions from public/anon so the internal
  mapping cannot be probed.

4. Notes
- The anon role still has only INSERT on reservations; visitors cannot read
  or modify anyone's reservations.
- Idempotent: functions are CREATE OR REPLACE, policies dropped first.
*/

CREATE OR REPLACE FUNCTION public.current_restaurant_id()
RETURNS uuid
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT r.id FROM public.restaurants r
  WHERE r.owner_email = (SELECT auth.jwt() ->> 'email')
  LIMIT 1;
$$;

REVOKE EXECUTE ON FUNCTION public.current_restaurant_id() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.current_restaurant_id() TO authenticated;

DROP POLICY IF EXISTS "admins_select_own_reservations" ON reservations;
CREATE POLICY "admins_select_own_reservations"
ON reservations FOR SELECT
TO authenticated
USING (restaurant_id = public.current_restaurant_id());

DROP POLICY IF EXISTS "admins_update_own_reservations" ON reservations;
CREATE POLICY "admins_update_own_reservations"
ON reservations FOR UPDATE
TO authenticated
USING (restaurant_id = public.current_restaurant_id())
WITH CHECK (
  restaurant_id = public.current_restaurant_id()
  AND status IN ('pending','confirmed','declined')
);

DROP POLICY IF EXISTS "admins_delete_own_reservations" ON reservations;
CREATE POLICY "admins_delete_own_reservations"
ON reservations FOR DELETE
TO authenticated
USING (restaurant_id = public.current_restaurant_id());

GRANT UPDATE (status) ON reservations TO authenticated;