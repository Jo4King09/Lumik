-- Nivel de cada alumno (1 a 12, de 1° básico a 4° medio), para mostrarle la
-- práctica SIMCE que le corresponde aunque no esté en ningún curso.

alter table public.profiles
  add column grade smallint references public.grades (number),
  add constraint profiles_grade_only_students check (grade is null or role = 'student');

-- Cada persona ya puede editar solo su propio perfil; aquí se agrega el nivel.
grant update (grade) on public.profiles to authenticated;

-- El registro ahora también envía el nivel. Si no viene o no es válido, queda
-- vacío y el alumno lo elige en su inicio.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_role text := new.raw_user_meta_data ->> 'role';
  requested_grade text := new.raw_user_meta_data ->> 'grade';
begin
  insert into public.profiles (id, full_name, role, grade)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), 'Sin nombre'),
    case when requested_role = 'teacher' then 'teacher'::public.user_role
         else 'student'::public.user_role end,
    case when requested_role is distinct from 'teacher' and requested_grade ~ '^([1-9]|1[0-2])$'
         then requested_grade::smallint end
  );
  return new;
end;
$$;
