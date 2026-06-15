
REVOKE EXECUTE ON FUNCTION public.try_create_match_from_driver() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.try_create_match_from_carrier() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC, anon;
