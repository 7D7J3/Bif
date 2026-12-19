-- À exécuter dans Supabase > SQL Editor

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  status text not null default 'pending' check (status in ('pending', 'verified', 'blocked')),
  role text not null default 'student' check (role in ('student', 'admin')),
  created_at timestamptz not null default now()
);

create table public.progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  subject text not null,
  video_key text not null,
  watched_at timestamptz not null default now(),
  primary key (user_id, subject, video_key)
);

-- crée automatiquement un profil à chaque inscription
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.progress enable row level security;

-- un élève lit uniquement son profil; il ne peut PAS modifier status/role
-- (les changements passent par l'API Express avec la service role key)
create policy "profil: lecture du sien" on public.profiles
  for select using (auth.uid() = id);

create policy "progress: lecture du sien" on public.progress
  for select using (auth.uid() = user_id);

create policy "progress: ajout du sien" on public.progress
  for insert with check (auth.uid() = user_id);

create policy "progress: suppression du sien" on public.progress
  for delete using (auth.uid() = user_id);

-- Pour créer ton premier admin, après ton inscription:
-- update public.profiles set role = 'admin', status = 'verified' where email = 'ton@email.com';
