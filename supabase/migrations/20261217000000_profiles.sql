-- Perfiles de usuario con rol (profesor o alumno).
-- Se crea un perfil automáticamente cuando alguien se registra.

create type public.user_role as enum ('teacher', 'student');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (char_length(full_name) between 1 and 80),
  role public.user_role not null,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Cada persona solo ve y edita su propio perfil.
create policy "Ver mi perfil"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Editar mi perfil"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- El rol no se puede cambiar desde la app: solo el nombre es editable.
revoke update on public.profiles from authenticated, anon;
grant update (full_name) on public.profiles to authenticated;

-- Crear el perfil al registrarse, con el nombre y rol enviados en el registro.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_role text := new.raw_user_meta_data ->> 'role';
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), 'Sin nombre'),
    case when requested_role = 'teacher' then 'teacher'::public.user_role
         else 'student'::public.user_role end
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
