-- Restrict privileged workspace RPCs to authenticated users.
-- The functions intentionally remain SECURITY DEFINER because they perform
-- membership lookups/writes that must work with workspace RLS enabled.
REVOKE ALL ON FUNCTION public.create_workspace_with_owner(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_workspace_with_owner(text) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.has_workspace_role(uuid, text[], uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_workspace_role(uuid, text[], uuid) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.is_workspace_member(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_workspace_member(uuid, uuid) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.save_brand_kit(uuid, text, text, text, text, text, text, text, text, text, text, text, text, text, text, text[], text[], text[], text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_brand_kit(uuid, text, text, text, text, text, text, text, text, text, text, text, text, text, text[], text[], text[], text) TO authenticated, service_role;

-- These tables already have workspace-scoped RLS policies. Remove the
-- unnecessary anon table privileges so anonymous requests cannot reach them.
REVOKE ALL PRIVILEGES ON TABLE
  public.content_pieces,
  public.content_piece_targets,
  public.content_media_assets
FROM anon;

-- Pin the trigger function's search_path. Built-ins are explicitly qualified.
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $function$
BEGIN
  NEW.updated_at = pg_catalog.timezone('utc', pg_catalog.now());
  RETURN NEW;
END;
$function$;
