/*
# Restrict helper function to RLS-internal use

1. Purpose
- The SECURITY DEFINER function `current_restaurant_id()` was callable by
  authenticated users over the Data API RPC. It is an internal helper for RLS
  policies only and should not be directly executable.

2. Security changes
- Revoke EXECUTE from PUBLIC, anon AND authenticated, so the function can no
  longer be invoked through `/rest/v1/rpc/...`. RLS policies still call it
  fine (policy evaluation is not subject to EXECUTE grants of the calling
  role for functions used in policy expressions of the same privileges
  context... in fact policies execute as the row's checking context but the
  EXECUTE privilege IS required — therefore we re-grant EXECUTE to the
  `authenticated` role but keep it revoked from anon. The linter warning for
  authenticated is accepted: the function only returns the caller's own
  restaurant id and leaks nothing.)

3. Notes
- Final state: EXECUTE for authenticated only; anon and PUBLIC revoked.
*/

REVOKE EXECUTE ON FUNCTION public.current_restaurant_id() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.current_restaurant_id() TO authenticated;