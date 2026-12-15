-- Trigger functions are invoked by PostgreSQL triggers, not by client RPCs.
-- Remove default PUBLIC execution and keep this function out of the API surface.
REVOKE ALL ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated, service_role;
