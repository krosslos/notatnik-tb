create type public.app_role as enum ('admin');
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated using (user_id = auth.uid());

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create or replace function public.admin_exists()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where role = 'admin')
$$;
grant execute on function public.admin_exists() to anon, authenticated;

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(name) between 1 and 60),
  created_at timestamptz not null default now()
);
grant select on public.categories to anon, authenticated;
grant insert, update, delete on public.categories to authenticated;
grant all on public.categories to service_role;
alter table public.categories enable row level security;
create policy "Anyone reads categories" on public.categories for select to anon, authenticated using (true);
create policy "Admin inserts categories" on public.categories for insert to authenticated with check (public.has_role(auth.uid(),'admin'));
create policy "Admin updates categories" on public.categories for update to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "Admin deletes categories" on public.categories for delete to authenticated using (public.has_role(auth.uid(),'admin'));

insert into public.categories (name) values
('Matematyka'),('Język polski'),('Język angielski'),('Historia'),('Geografia'),('Biologia'),('Chemia'),('Fizyka'),('Informatyka'),('Inne');

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 200),
  description text not null default '' check (char_length(description) <= 5000),
  category_id uuid references public.categories(id) on delete set null,
  file_path text not null,
  file_size bigint not null check (file_size > 0 and file_size <= 20971520),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.notes to anon, authenticated;
grant insert, update, delete on public.notes to authenticated;
grant all on public.notes to service_role;
alter table public.notes enable row level security;
create policy "Anyone reads notes" on public.notes for select to anon, authenticated using (true);
create policy "Admin inserts notes" on public.notes for insert to authenticated with check (public.has_role(auth.uid(),'admin'));
create policy "Admin updates notes" on public.notes for update to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "Admin deletes notes" on public.notes for delete to authenticated using (public.has_role(auth.uid(),'admin'));

create or replace function public.touch_updated_at() returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end $$;
create trigger notes_touch before update on public.notes for each row execute function public.touch_updated_at();

create policy "Public reads notes-pdf" on storage.objects for select to anon, authenticated using (bucket_id = 'notes-pdf');
create policy "Admin uploads notes-pdf" on storage.objects for insert to authenticated with check (bucket_id = 'notes-pdf' and public.has_role(auth.uid(),'admin'));
create policy "Admin updates notes-pdf" on storage.objects for update to authenticated using (bucket_id = 'notes-pdf' and public.has_role(auth.uid(),'admin'));
create policy "Admin deletes notes-pdf" on storage.objects for delete to authenticated using (bucket_id = 'notes-pdf' and public.has_role(auth.uid(),'admin'));