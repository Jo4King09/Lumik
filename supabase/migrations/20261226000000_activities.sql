-- Actividades: preguntas que el profesor crea dentro de una unidad de su curso,
-- con un plazo. Las preguntas son de la actividad: si se borra, se van con ella.
-- El alumno ve su puntaje al enviar y las respuestas correctas cuando vence el plazo.

create table public.activities (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid not null references public.units (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  due_at timestamptz not null,
  -- Vacío mientras es borrador: los alumnos no la ven.
  published_at timestamptz,
  created_at timestamptz not null default now()
);
create index activities_unit_id_idx on public.activities (unit_id, due_at);

create table public.activity_passages (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid not null references public.activities (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  body text not null check (char_length(body) between 1 and 8000)
);
create index activity_passages_activity_id_idx on public.activity_passages (activity_id);

-- content y answer tienen la misma forma que en public.questions.
create table public.activity_questions (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid not null references public.activities (id) on delete cascade,
  passage_id uuid references public.activity_passages (id) on delete set null,
  position integer not null,
  kind public.question_kind not null,
  prompt text not null check (char_length(prompt) between 1 and 600),
  content jsonb not null default '{}'
);
create index activity_questions_activity_id_idx on public.activity_questions (activity_id, position);
create index activity_questions_passage_id_idx on public.activity_questions (passage_id);

-- Aparte, para que el alumno no pueda leerla antes de tiempo.
create table public.activity_answers (
  question_id uuid primary key references public.activity_questions (id) on delete cascade,
  answer jsonb not null,
  explanation text check (char_length(explanation) <= 600)
);

-- Lo que respondió cada alumno. El puntaje queda guardado aquí, así que no
-- depende de que las preguntas sigan existiendo.
--   answers: {"id de la pregunta": respuesta}, donde la respuesta es
--     choice: 1   fill: "doce"   match: [1, 0, 2]
--   results: {"id de la pregunta": true o false}
create table public.activity_attempts (
  activity_id uuid not null references public.activities (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  answers jsonb not null,
  results jsonb not null,
  score integer not null,
  total integer not null,
  submitted_at timestamptz not null default now(),
  primary key (activity_id, student_id)
);
create index activity_attempts_student_id_idx on public.activity_attempts (student_id);

-- Funciones de apoyo para las políticas.
create function public.teaches_activity(target_activity uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.activities a
    join public.units u on u.id = a.unit_id
    join public.courses c on c.id = u.course_id
    join public.subjects s on s.id = c.subject_id
    where a.id = target_activity and s.teacher_id = (select auth.uid())
  );
$$;

-- ¿Es una actividad publicada de un curso del alumno?
create function public.can_see_activity(target_activity uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.activities a
    where a.id = target_activity
      and a.published_at is not null
      and public.is_enrolled_in_unit(a.unit_id)
  );
$$;

create function public.guard_activity()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.published_at is null and new.published_at is not null then
    if new.due_at <= now() then
      raise exception 'due_in_past' using errcode = 'P0001';
    end if;
    if not exists (select 1 from public.activity_questions q where q.activity_id = new.id) then
      raise exception 'no_questions' using errcode = 'P0001';
    end if;
    new.published_at := now();
  elsif old.published_at is not null and new.published_at is null then
    if exists (select 1 from public.activity_attempts t where t.activity_id = new.id) then
      raise exception 'has_attempts' using errcode = 'P0001';
    end if;
  elsif old.published_at is not null and new.due_at <> old.due_at and old.due_at <= now() then
    -- Ya se mostraron las respuestas correctas.
    raise exception 'activity_closed' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger activities_guard
  before update on public.activities
  for each row execute function public.guard_activity();

-- Deja pasar solo al profesor de la actividad y solo mientras es borrador.
create function public.lock_draft_activity(target_activity uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  published timestamptz;
begin
  if not public.teaches_activity(target_activity) then
    raise exception 'activity_not_found' using errcode = 'P0002';
  end if;
  select a.published_at into published
  from public.activities a where a.id = target_activity for update;
  if published is not null then
    raise exception 'already_published' using errcode = 'P0001';
  end if;
end;
$$;

-- items: [{"kind", "prompt", "content", "answer", "explanation"}]
-- passage: {"title", "body"} o null. Devuelve cuántas preguntas guardó.
create function public.add_activity_questions(target_activity uuid, passage jsonb, items jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_passage uuid;
  new_question uuid;
  last_position integer;
  existing integer;
  item jsonb;
  saved integer := 0;
begin
  perform public.lock_draft_activity(target_activity);

  select count(*), coalesce(max(q.position), 0) into existing, last_position
  from public.activity_questions q where q.activity_id = target_activity;
  if existing + jsonb_array_length(items) > 30 then
    raise exception 'too_many_questions' using errcode = 'P0001';
  end if;

  if passage ->> 'body' is not null then
    insert into public.activity_passages (activity_id, title, body)
    values (target_activity, passage ->> 'title', passage ->> 'body')
    returning id into new_passage;
  end if;

  for item in select * from jsonb_array_elements(items) loop
    if not public.is_valid_question(
      (item ->> 'kind')::public.question_kind, item ->> 'prompt', item -> 'content', item -> 'answer'
    ) then
      raise exception 'invalid_question' using errcode = 'P0001';
    end if;
    saved := saved + 1;
    insert into public.activity_questions (activity_id, passage_id, position, kind, prompt, content)
    values (
      target_activity, new_passage, last_position + saved,
      (item ->> 'kind')::public.question_kind, item ->> 'prompt', item -> 'content'
    ) returning id into new_question;
    insert into public.activity_answers (question_id, answer, explanation)
    values (new_question, item -> 'answer', nullif(trim(item ->> 'explanation'), ''));
  end loop;
  return saved;
end;
$$;

-- Corregir una pregunta y su respuesta, todo junto.
create function public.save_activity_question(
  target uuid, new_prompt text, new_content jsonb, new_answer jsonb, new_explanation text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  question public.activity_questions;
begin
  select * into question from public.activity_questions q where q.id = target;
  if question.id is null then
    raise exception 'question_not_found' using errcode = 'P0002';
  end if;
  perform public.lock_draft_activity(question.activity_id);
  if not public.is_valid_question(question.kind, new_prompt, new_content, new_answer) then
    raise exception 'invalid_question' using errcode = 'P0001';
  end if;
  update public.activity_questions set prompt = new_prompt, content = new_content where id = target;
  update public.activity_answers
  set answer = new_answer, explanation = nullif(trim(new_explanation), '')
  where question_id = target;
end;
$$;

-- Para comparar respuestas escritas: sin mayúsculas, espacios de más ni punto
-- final, y con 3.5 igual a 3,5.
create function public.normalize_answer(value text)
returns text
language sql
immutable
set search_path = ''
as $$
  select replace(regexp_replace(regexp_replace(lower(trim(value)), '\s+', ' ', 'g'), '\s*\.$', ''), '.', ',');
$$;

create function public.is_right_answer(kind public.question_kind, answer jsonb, given jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(case kind
    when 'choice' then given = answer -> 'correct'
    when 'match' then given = answer -> 'pairs'
    else exists (
      select 1 from jsonb_array_elements_text(answer -> 'accepted') accepted
      where public.normalize_answer(accepted) = public.normalize_answer(given #>> '{}')
    )
  end, false);
$$;

-- El alumno envía sus respuestas, una sola vez y dentro del plazo.
create function public.submit_activity(target_activity uuid, given jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  due timestamptz;
begin
  if not public.can_see_activity(target_activity) then
    raise exception 'activity_not_found' using errcode = 'P0002';
  end if;
  select a.due_at into due
  from public.activities a
  where a.id = target_activity and a.published_at is not null
  for share;
  if due is null or due <= now() then
    raise exception 'activity_closed' using errcode = 'P0001';
  end if;
  if pg_column_size(given) > 20000 then
    raise exception 'too_long' using errcode = 'P0001';
  end if;

  insert into public.activity_attempts (activity_id, student_id, answers, results, score, total)
  select target_activity, (select auth.uid()),
    jsonb_object_agg(r.id, r.given),
    jsonb_object_agg(r.id, r.is_right),
    count(*) filter (where r.is_right),
    count(*)
  from (
    select q.id, given -> q.id::text as given,
      public.is_right_answer(q.kind, a.answer, given -> q.id::text) as is_right
    from public.activity_questions q
    join public.activity_answers a on a.question_id = q.id
    where q.activity_id = target_activity
  ) r;
exception
  when unique_violation then
    raise exception 'already_submitted' using errcode = 'P0001';
end;
$$;

revoke execute on function
  public.lock_draft_activity(uuid),
  public.add_activity_questions(uuid, jsonb, jsonb),
  public.save_activity_question(uuid, text, jsonb, jsonb, text),
  public.submit_activity(uuid, jsonb)
  from public, anon, authenticated;
grant execute on function
  public.add_activity_questions(uuid, jsonb, jsonb),
  public.save_activity_question(uuid, text, jsonb, jsonb, text),
  public.submit_activity(uuid, jsonb)
  to authenticated;

-- Seguridad por filas.
alter table public.activities enable row level security;
alter table public.activity_passages enable row level security;
alter table public.activity_questions enable row level security;
alter table public.activity_answers enable row level security;
alter table public.activity_attempts enable row level security;

create policy "Profesor maneja las actividades de sus unidades"
  on public.activities for all to authenticated
  using (public.teaches_unit(unit_id))
  with check (public.teaches_unit(unit_id));

create policy "Alumno ve las actividades publicadas de sus cursos"
  on public.activities for select to authenticated
  using (published_at is not null and public.is_enrolled_in_unit(unit_id));

create policy "Ver las lecturas de una actividad"
  on public.activity_passages for select to authenticated
  using (public.teaches_activity(activity_id) or public.can_see_activity(activity_id));

create policy "Ver las preguntas de una actividad"
  on public.activity_questions for select to authenticated
  using (public.teaches_activity(activity_id) or public.can_see_activity(activity_id));

create policy "Profesor borra preguntas de un borrador"
  on public.activity_questions for delete to authenticated
  using (
    public.teaches_activity(activity_id)
    and exists (select 1 from public.activities a where a.id = activity_id and a.published_at is null)
  );

create policy "Profesor ve las respuestas; el alumno, cuando vence el plazo"
  on public.activity_answers for select to authenticated
  using (exists (
    select 1
    from public.activity_questions q
    join public.activities a on a.id = q.activity_id
    where q.id = question_id
      and (
        public.teaches_activity(a.id)
        or (a.due_at <= now() and public.can_see_activity(a.id))
      )
  ));

create policy "Alumno ve sus resultados"
  on public.activity_attempts for select to authenticated
  using (student_id = (select auth.uid()));

create policy "Profesor ve los resultados de sus actividades"
  on public.activity_attempts for select to authenticated
  using (public.teaches_activity(activity_id));

revoke insert, update, truncate on public.activities from authenticated, anon;
grant insert (unit_id, title, due_at) on public.activities to authenticated;
grant update (title, due_at, published_at) on public.activities to authenticated;
revoke insert, update, truncate on public.activity_questions from authenticated, anon;
revoke insert, update, delete, truncate
  on public.activity_passages, public.activity_answers, public.activity_attempts
  from authenticated, anon;
