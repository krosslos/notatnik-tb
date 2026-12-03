revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;
revoke execute on function public.admin_exists() from public, anon, authenticated;
grant execute on function public.admin_exists() to service_role;