-- Banco de preguntas de Lumik, compartido por Clases y SIMCE.
-- Un alumno solo ve preguntas aprobadas por una persona, y nunca la respuesta:
-- la respuesta vive en otra tabla que solo leen los revisores.

-- Revisores: personas que aprueban preguntas. Se nombran desde el SQL Editor de
-- Supabase (ver docs/SUPABASE.md); la app no puede cambiar esta columna.
alter table public.profiles add column is_reviewer boolean not null default false;

create function public.is_reviewer()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.is_reviewer
  );
$$;

create type public.question_kind as enum ('choice', 'fill', 'match');
create type public.question_status as enum ('draft', 'approved', 'discarded');

-- Lecturas que acompañan a una o más preguntas.
create table public.passages (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  body text not null check (char_length(body) between 1 and 8000),
  source text not null default 'Texto original de Lumik' check (char_length(source) between 1 and 200),
  created_at timestamptz not null default now()
);

alter table public.skills add constraint skills_id_area_key unique (id, area_code);

-- content según el tipo:
--   choice: {"options": ["3", "4", "5"]}
--   fill:   {} (el enunciado lleva ___ donde va la respuesta)
--   match:  {"left": ["Chile", "Perú"...], "right": ["Lima", "Santiago"...]}
create table public.questions (
  id uuid primary key default gen_random_uuid(),
  area_code text not null references public.learning_areas (code),
  grade smallint not null references public.grades (number),
  skill_id uuid,
  objective_id uuid references public.learning_objectives (id),
  passage_id uuid references public.passages (id),
  kind public.question_kind not null,
  prompt text not null check (char_length(prompt) between 1 and 600),
  content jsonb not null default '{}',
  difficulty smallint not null default 1 check (difficulty between 1 and 3),
  status public.question_status not null default 'draft',
  reviewed_by uuid references public.profiles (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  -- La habilidad tiene que ser de la misma asignatura.
  foreign key (skill_id, area_code) references public.skills (id, area_code)
);
create index questions_bank_idx on public.questions (status, area_code, grade, skill_id);
create index questions_passage_id_idx on public.questions (passage_id);

-- answer según el tipo:
--   choice: {"correct": 1}              posición en options, desde 0
--   fill:   {"accepted": ["doce", "12"]}
--   match:  {"pairs": [1, 0, 2]}        para cada left, su posición en right
create table public.question_answers (
  question_id uuid primary key references public.questions (id) on delete cascade,
  answer jsonb not null,
  explanation text check (char_length(explanation) <= 600)
);

-- ¿La pregunta está completa y su respuesta calza con ella?
create function public.is_valid_question(
  kind public.question_kind, prompt text, content jsonb, answer jsonb
)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  items text[];
  others text[];
  positions int[];
begin
  if kind = 'choice' then
    items := array(select trim(jsonb_array_elements_text(content -> 'options')));
    return coalesce(
      cardinality(items) between 2 and 4
      and '' <> all (items)
      and cardinality(items) = (select count(distinct i) from unnest(items) i)
      and (answer ->> 'correct')::int between 0 and cardinality(items) - 1, false);
  elsif kind = 'fill' then
    items := array(select trim(jsonb_array_elements_text(answer -> 'accepted')));
    return coalesce(
      position('___' in prompt) > 0 and cardinality(items) between 1 and 10 and '' <> all (items), false);
  end if;

  items := array(select trim(jsonb_array_elements_text(content -> 'left')));
  others := array(select trim(jsonb_array_elements_text(content -> 'right')));
  positions := array(select jsonb_array_elements_text(answer -> 'pairs')::int order by 1);
  return coalesce(
    cardinality(items) between 3 and 5
    and '' <> all (items) and '' <> all (others)
    and cardinality(items) = (select count(distinct i) from unnest(items) i)
    and cardinality(others) = (select count(distinct o) from unnest(others) o)
    and positions = array(select generate_series(0, cardinality(items) - 1))
    and cardinality(others) = cardinality(items), false);
exception
  when others then return false; -- content o answer con otra forma
end;
$$;

-- Ninguna pregunta queda aprobada sin una respuesta válida.
create function public.guard_question()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.skill_id is not null and not exists (
    select 1 from public.skills s
    where s.id = new.skill_id and new.grade between s.first_grade and s.last_grade
  ) then
    raise exception 'skill_not_in_grade' using errcode = 'P0001';
  end if;
  if new.status = 'approved' and not exists (
    select 1 from public.question_answers a
    where a.question_id = new.id
      and public.is_valid_question(new.kind, new.prompt, new.content, a.answer)
  ) then
    raise exception 'invalid_question' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger questions_guard
  before insert or update on public.questions
  for each row execute function public.guard_question();

-- La respuesta de una pregunta aprobada no se cambia sin volver a revisarla.
create function public.guard_question_answer()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if exists (
    select 1 from public.questions q where q.id = old.question_id and q.status = 'approved'
  ) then
    raise exception 'question_is_approved' using errcode = 'P0001';
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

create trigger question_answers_guard
  before update or delete on public.question_answers
  for each row execute function public.guard_question_answer();

-- Corregir una pregunta y dejarla en borrador, aprobada o descartada, todo junto.
create function public.review_question(
  target uuid,
  new_prompt text,
  new_content jsonb,
  new_answer jsonb,
  new_explanation text,
  new_difficulty int,
  new_status public.question_status
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_reviewer() then
    raise exception 'only_reviewers' using errcode = '42501';
  end if;

  update public.questions
  set status = 'draft', prompt = new_prompt, content = new_content, difficulty = new_difficulty
  where id = target;
  if not found then
    raise exception 'question_not_found' using errcode = 'P0002';
  end if;

  insert into public.question_answers (question_id, answer, explanation)
  values (target, new_answer, nullif(trim(new_explanation), ''))
  on conflict (question_id) do update
    set answer = excluded.answer, explanation = excluded.explanation;

  update public.questions
  set status = new_status, reviewed_by = (select auth.uid()), reviewed_at = now()
  where id = target;
end;
$$;
revoke execute on function public.review_question(uuid, text, jsonb, jsonb, text, int, public.question_status)
  from public, anon;
grant execute on function public.review_question(uuid, text, jsonb, jsonb, text, int, public.question_status)
  to authenticated;

-- Seguridad por filas. Nadie escribe directo: solo con review_question.
alter table public.passages enable row level security;
alter table public.questions enable row level security;
alter table public.question_answers enable row level security;

create policy "Ver preguntas aprobadas"
  on public.questions for select to authenticated
  using (status = 'approved' or (select public.is_reviewer()));

create policy "Revisor ve las respuestas"
  on public.question_answers for select to authenticated
  using ((select public.is_reviewer()));

create policy "Ver lecturas de preguntas aprobadas"
  on public.passages for select to authenticated
  using (
    (select public.is_reviewer())
    or exists (select 1 from public.questions q where q.passage_id = id and q.status = 'approved')
  );

revoke insert, update, delete, truncate
  on public.passages, public.questions, public.question_answers
  from authenticated, anon;

-- Preguntas de ejemplo, originales de Lumik y en borrador, para probar la revisión.
with reading as (
  insert into public.passages (title, body) values (
    'El farol de la caleta',
    E'En la caleta donde vive Martina hay un farol antiguo. Cada tarde, su abuelo sube la escalera y lo enciende para que los botes encuentren el camino de regreso.\n\nUn día de mucha neblina, el abuelo amaneció resfriado. Martina miró el mar: todavía faltaban tres botes por volver. Se puso el abrigo, tomó la linterna y subió la escalera contando los peldaños para no tener miedo.\n\nCuando el farol se encendió, se escuchó una bocina a lo lejos. Después otra. Y después otra más. Esa noche, los pescadores dejaron en su puerta un gorro de lana amarillo, del mismo color que la luz.'
  ) returning id
), data (area, grade, skill, with_reading, kind, prompt, content, difficulty, answer, explanation) as (values
  ('language', 4, 'Localizar información', true, 'choice',
    '¿Cuántos botes faltaban por volver?',
    '{"options": ["Uno", "Dos", "Tres", "Cuatro"]}', 1, '{"correct": 2}',
    'El texto dice: "todavía faltaban tres botes por volver".'),
  ('language', 4, 'Interpretar y relacionar', true, 'choice',
    '¿Por qué los pescadores le dejaron un gorro a Martina?',
    '{"options": ["Porque estaba de cumpleaños", "Para agradecerle que encendió el farol", "Porque su abuelo se lo pidió", "Para que saliera a pescar"]}', 2, '{"correct": 1}',
    'Gracias a la luz que encendió Martina, los botes pudieron volver.'),
  ('math', 2, 'Números y operaciones', false, 'fill',
    'Sofía tiene 8 láminas y le regalan 7. Ahora tiene ___ láminas.',
    '{}', 1, '{"accepted": ["15", "quince"]}', '8 + 7 = 15.'),
  ('math', 6, 'Números y operaciones', false, 'match',
    'Une cada fracción con su número decimal.',
    '{"left": ["1/2", "1/4", "3/4", "1/5"], "right": ["0,2", "0,25", "0,5", "0,75"]}', 2, '{"pairs": [2, 1, 3, 0]}',
    'Divide el número de arriba por el de abajo: 1 : 2 = 0,5.'),
  ('math', 8, 'Álgebra y funciones', false, 'choice',
    'Si 3x + 5 = 20, ¿cuánto vale x?',
    '{"options": ["3", "5", "8", "15"]}', 1, '{"correct": 1}',
    'Resta 5 a los dos lados: 3x = 15. Luego divide por 3: x = 5.'),
  ('math', 10, 'Probabilidad y estadística', false, 'choice',
    'Se lanza un dado de seis caras. ¿Cuál es la probabilidad de obtener un número mayor que 4?',
    '{"options": ["1/6", "1/3", "1/2", "2/3"]}', 2, '{"correct": 1}',
    'Los números mayores que 4 son 5 y 6: 2 casos de 6, es decir, 1/3.')
), added as (
  insert into public.questions (area_code, grade, skill_id, passage_id, kind, prompt, content, difficulty)
  select d.area, d.grade, s.id, case when d.with_reading then r.id end,
    d.kind::public.question_kind, d.prompt, d.content::jsonb, d.difficulty
  from data d
  cross join reading r
  join public.skills s on s.area_code = d.area and s.name = d.skill
  returning id, prompt
)
insert into public.question_answers (question_id, answer, explanation)
select a.id, d.answer::jsonb, d.explanation
from added a join data d on d.prompt = a.prompt;
