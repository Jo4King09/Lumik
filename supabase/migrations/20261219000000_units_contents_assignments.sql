-- Unidades de un curso, con su contenido para estudiar y sus tareas.

create table public.units (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  position integer not null default 0,
  created_at timestamptz not null default now()
);
create index units_course_id_idx on public.units (course_id, position);

create type public.content_kind as enum ('text', 'link', 'video');

create table public.contents (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid not null references public.units (id) on delete cascade,
  kind public.content_kind not null,
  title text not null check (char_length(title) between 1 and 120),
  body text check (char_length(body) <= 5000),
  url text check (url ~ '^https://' and char_length(url) <= 500),
  created_at timestamptz not null default now(),
  -- Un texto lleva cuerpo; un enlace o video lleva dirección.
  check (
    (kind = 'text' and body is not null and url is null)
    or (kind in ('link', 'video') and url is not null)
  )
);
create index contents_unit_id_idx on public.contents (unit_id, created_at);

create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid not null references public.units (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  instructions text check (char_length(instructions) <= 5000),
  due_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index assignments_unit_id_idx on public.assignments (unit_id, due_at);

-- ¿El usuario actual es el profesor dueño de este curso / unidad?
-- Se evalúan con los permisos de quien consulta, así que respetan RLS.
create function public.teaches_course(target_course uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.courses c
    join public.subjects s on s.id = c.subject_id
    where c.id = target_course and s.teacher_id = (select auth.uid())
  );
$$;

create function public.teaches_unit(target_unit uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1 from public.units u
    where u.id = target_unit and public.teaches_course(u.course_id)
  );
$$;

-- Seguridad por filas: solo el profesor del curso ve y maneja sus unidades,
-- contenido y tareas. Los alumnos se agregan cuando existan las inscripciones.
alter table public.units enable row level security;
alter table public.contents enable row level security;
alter table public.assignments enable row level security;

create policy "Profesor maneja las unidades de sus cursos"
  on public.units for all to authenticated
  using (public.teaches_course(course_id))
  with check (public.teaches_course(course_id));

create policy "Profesor maneja el contenido de sus unidades"
  on public.contents for all to authenticated
  using (public.teaches_unit(unit_id))
  with check (public.teaches_unit(unit_id));

create policy "Profesor maneja las tareas de sus unidades"
  on public.assignments for all to authenticated
  using (public.teaches_unit(unit_id))
  with check (public.teaches_unit(unit_id));

-- Una unidad, contenido o tarea no se cambia de curso o unidad desde la app.
revoke update on public.units from authenticated, anon;
grant update (title, position) on public.units to authenticated;
revoke update on public.contents from authenticated, anon;
grant update (title, body, url) on public.contents to authenticated;
revoke update on public.assignments from authenticated, anon;
grant update (title, instructions, due_at) on public.assignments to authenticated;

-- El trigger ya pone el código del curso; el valor por defecto le avisa a los
-- tipos generados que no hay que mandarlo al crear un curso.
alter table public.courses alter column join_code set default public.generate_join_code();
