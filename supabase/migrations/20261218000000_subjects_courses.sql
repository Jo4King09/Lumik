-- Materias (de un profesor) y cursos (grupos de alumnos dentro de una materia).

create type public.subject_color as enum (
  'blue', 'coral', 'purple', 'green', 'pink', 'teal', 'orange', 'lime'
);

create table public.subjects (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  description text check (char_length(description) <= 280),
  color public.subject_color not null default 'blue',
  created_at timestamptz not null default now()
);
create index subjects_teacher_id_idx on public.subjects (teacher_id);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  grade text not null check (char_length(grade) between 1 and 20),
  join_code text not null unique check (join_code ~ '^[A-Z2-9]{6}$'),
  created_at timestamptz not null default now()
);
create index courses_subject_id_idx on public.courses (subject_id);

-- Código de 6 caracteres sin letras confusas (sin O, 0, I, 1, L).
create function public.generate_join_code()
returns text
language plpgsql
set search_path = ''
as $$
declare
  alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  code text;
begin
  loop
    code := '';
    for i in 1..6 loop
      code := code || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
    end loop;
    exit when not exists (select 1 from public.courses where join_code = code);
  end loop;
  return code;
end;
$$;

create function public.set_course_join_code()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.join_code := public.generate_join_code();
  return new;
end;
$$;

create trigger courses_set_join_code
  before insert on public.courses
  for each row execute function public.set_course_join_code();

-- Seguridad por filas: cada profesor solo ve y maneja lo suyo.
alter table public.subjects enable row level security;
alter table public.courses enable row level security;

create policy "Profesor ve sus materias"
  on public.subjects for select to authenticated
  using ((select auth.uid()) = teacher_id);

create policy "Profesor crea materias"
  on public.subjects for insert to authenticated
  with check (
    (select auth.uid()) = teacher_id
    and exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'teacher'
    )
  );

create policy "Profesor edita sus materias"
  on public.subjects for update to authenticated
  using ((select auth.uid()) = teacher_id)
  with check ((select auth.uid()) = teacher_id);

create policy "Profesor borra sus materias"
  on public.subjects for delete to authenticated
  using ((select auth.uid()) = teacher_id);

create policy "Profesor ve los cursos de sus materias"
  on public.courses for select to authenticated
  using (exists (
    select 1 from public.subjects s
    where s.id = subject_id and s.teacher_id = (select auth.uid())
  ));

create policy "Profesor crea cursos en sus materias"
  on public.courses for insert to authenticated
  with check (exists (
    select 1 from public.subjects s
    where s.id = subject_id and s.teacher_id = (select auth.uid())
  ));

create policy "Profesor edita cursos de sus materias"
  on public.courses for update to authenticated
  using (exists (
    select 1 from public.subjects s
    where s.id = subject_id and s.teacher_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.subjects s
    where s.id = subject_id and s.teacher_id = (select auth.uid())
  ));

create policy "Profesor borra cursos de sus materias"
  on public.courses for delete to authenticated
  using (exists (
    select 1 from public.subjects s
    where s.id = subject_id and s.teacher_id = (select auth.uid())
  ));

-- El código y la materia de un curso no se cambian desde la app.
revoke update on public.courses from authenticated, anon;
grant update (name, grade) on public.courses to authenticated;
revoke update on public.subjects from authenticated, anon;
grant update (name, description, color) on public.subjects to authenticated;
