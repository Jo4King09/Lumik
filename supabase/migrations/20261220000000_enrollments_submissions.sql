-- Alumnos inscritos en cursos y sus entregas de tareas, con nota del profesor.

create table public.enrollments (
  course_id uuid not null references public.courses (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (course_id, student_id)
);
create index enrollments_student_id_idx on public.enrollments (student_id);

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 5000),
  submitted_at timestamptz not null default now(),
  grade numeric(2, 1) check (grade between 1.0 and 7.0),
  feedback text check (char_length(feedback) <= 1000),
  graded_at timestamptz,
  unique (assignment_id, student_id)
);
create index submissions_student_id_idx on public.submissions (student_id);

-- Funciones de apoyo. Son "security definer" para leer inscripciones sin
-- pasar por las políticas de cada tabla (así no se llaman entre ellas en bucle).
create function public.is_enrolled(target_course uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.enrollments e
    where e.course_id = target_course and e.student_id = (select auth.uid())
  );
$$;

create function public.is_enrolled_in_subject(target_subject uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.enrollments e
    join public.courses c on c.id = e.course_id
    where c.subject_id = target_subject and e.student_id = (select auth.uid())
  );
$$;

create function public.is_enrolled_in_unit(target_unit uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.enrollments e
    join public.units u on u.course_id = e.course_id
    where u.id = target_unit and e.student_id = (select auth.uid())
  );
$$;

-- ¿El alumno está en algún curso del profesor actual?
create function public.teaches_student(target_student uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.enrollments e
    join public.courses c on c.id = e.course_id
    join public.subjects s on s.id = c.subject_id
    where e.student_id = target_student and s.teacher_id = (select auth.uid())
  );
$$;

-- ¿La tarea es de una unidad del profesor actual?
create function public.teaches_assignment(target_assignment uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.assignments a
    join public.units u on u.id = a.unit_id
    join public.courses c on c.id = u.course_id
    join public.subjects s on s.id = c.subject_id
    where a.id = target_assignment and s.teacher_id = (select auth.uid())
  );
$$;

-- Unirse a un curso con su código. Solo alumnos. Devuelve el id del curso.
create function public.join_course(code text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  target uuid;
begin
  if not exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'student'
  ) then
    raise exception 'only_students' using errcode = 'P0001';
  end if;

  select c.id into target from public.courses c where c.join_code = upper(trim(code));
  if target is null then
    raise exception 'code_not_found' using errcode = 'P0002';
  end if;

  insert into public.enrollments (course_id, student_id)
  values (target, (select auth.uid()))
  on conflict do nothing;
  return target;
end;
$$;
revoke execute on function public.join_course(text) from public, anon;
grant execute on function public.join_course(text) to authenticated;

-- Las entregas: el alumno no toca la nota y el profesor no toca la respuesta.
create function public.guard_submission()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.grade := null;
    new.feedback := null;
    new.graded_at := null;
    new.submitted_at := now();
    return new;
  end if;

  if old.student_id = (select auth.uid()) then
    new.grade := old.grade;
    new.feedback := old.feedback;
    new.graded_at := old.graded_at;
    new.submitted_at := now();
  else
    new.body := old.body;
    new.submitted_at := old.submitted_at;
    new.graded_at := case when new.grade is null then null else now() end;
  end if;
  return new;
end;
$$;

create trigger submissions_guard
  before insert or update on public.submissions
  for each row execute function public.guard_submission();

-- Seguridad por filas.
alter table public.enrollments enable row level security;
alter table public.submissions enable row level security;

create policy "Alumno ve sus inscripciones"
  on public.enrollments for select to authenticated
  using (student_id = (select auth.uid()));

create policy "Profesor ve las inscripciones de sus cursos"
  on public.enrollments for select to authenticated
  using (public.teaches_course(course_id));

create policy "Profesor saca alumnos de sus cursos"
  on public.enrollments for delete to authenticated
  using (public.teaches_course(course_id));

create policy "Alumno ve las materias de sus cursos"
  on public.subjects for select to authenticated
  using (public.is_enrolled_in_subject(id));

create policy "Alumno ve sus cursos"
  on public.courses for select to authenticated
  using (public.is_enrolled(id));

create policy "Alumno ve las unidades de sus cursos"
  on public.units for select to authenticated
  using (public.is_enrolled(course_id));

create policy "Alumno ve el contenido de sus cursos"
  on public.contents for select to authenticated
  using (public.is_enrolled_in_unit(unit_id));

create policy "Alumno ve las tareas de sus cursos"
  on public.assignments for select to authenticated
  using (public.is_enrolled_in_unit(unit_id));

create policy "Profesor ve el nombre de sus alumnos"
  on public.profiles for select to authenticated
  using (public.teaches_student(id));

create policy "Alumno ve sus entregas"
  on public.submissions for select to authenticated
  using (student_id = (select auth.uid()));

-- Se entrega o corrige solo antes de la fecha y mientras no tenga nota.
create policy "Alumno entrega tareas de sus cursos"
  on public.submissions for insert to authenticated
  with check (
    student_id = (select auth.uid())
    and exists (
      select 1 from public.assignments a
      where a.id = assignment_id and a.due_at > now() and public.is_enrolled_in_unit(a.unit_id)
    )
  );

create policy "Alumno corrige su entrega"
  on public.submissions for update to authenticated
  using (
    student_id = (select auth.uid())
    and grade is null
    and exists (select 1 from public.assignments a where a.id = assignment_id and a.due_at > now())
  )
  with check (student_id = (select auth.uid()));

create policy "Profesor ve las entregas de sus tareas"
  on public.submissions for select to authenticated
  using (public.teaches_assignment(assignment_id));

create policy "Profesor pone nota"
  on public.submissions for update to authenticated
  using (public.teaches_assignment(assignment_id))
  with check (public.teaches_assignment(assignment_id));

revoke update on public.enrollments from authenticated, anon;
revoke update on public.submissions from authenticated, anon;
grant update (body, grade, feedback) on public.submissions to authenticated;
