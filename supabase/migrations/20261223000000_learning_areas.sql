-- Lista común de asignaturas, niveles, habilidades y objetivos de aprendizaje.
-- La usan las secciones Clases y SIMCE para ordenar igual sus preguntas.
-- Solo se cambia con migraciones: desde la app nadie puede escribir aquí.

create table public.grades (
  number smallint primary key check (number between 1 and 12),
  name text not null unique
);

insert into public.grades (number, name) values
  (1, '1° básico'), (2, '2° básico'), (3, '3° básico'), (4, '4° básico'),
  (5, '5° básico'), (6, '6° básico'), (7, '7° básico'), (8, '8° básico'),
  (9, '1° medio'), (10, '2° medio'), (11, '3° medio'), (12, '4° medio');

-- Asignaturas del currículum. No confundir con subjects, que son las materias
-- que crea cada profesor (ej. "Matemáticas del 7°B").
create table public.learning_areas (
  code text primary key check (code ~ '^[a-z_]{1,40}$'),
  name text not null unique,
  first_grade smallint not null default 1 references public.grades (number),
  last_grade smallint not null default 12 references public.grades (number),
  position smallint not null unique,
  check (first_grade <= last_grade)
);

-- Lectura y Matemática van primero porque son el foco del SIMCE.
insert into public.learning_areas (code, name, first_grade, last_grade, position) values
  ('language', 'Lenguaje', 1, 12, 1),
  ('math', 'Matemática', 1, 12, 2),
  ('science', 'Ciencias Naturales', 1, 10, 3),
  ('history', 'Historia, Geografía y Ciencias Sociales', 1, 12, 4),
  ('english', 'Inglés', 1, 12, 5),
  ('citizenship_science', 'Ciencias para la Ciudadanía', 11, 12, 6),
  ('civics', 'Educación Ciudadana', 11, 12, 7),
  ('philosophy', 'Filosofía', 11, 12, 8),
  ('visual_arts', 'Artes Visuales', 1, 12, 9),
  ('music', 'Música', 1, 12, 10),
  ('technology', 'Tecnología', 1, 10, 11),
  ('physical_education', 'Educación Física y Salud', 1, 12, 12),
  ('guidance', 'Orientación', 1, 10, 13),
  ('religion', 'Religión', 1, 12, 14),
  ('indigenous_language', 'Lengua Indígena', 1, 8, 15);

-- Habilidades (Lectura) y ejes (Matemática) con que se ordena la práctica.
-- Fuentes: ejemplos de preguntas Simce de la Agencia de Calidad (básica y
-- II medio) y temario 2° medio del Mineduc. En los niveles que no rinden SIMCE
-- se usan las del nivel evaluado más cercano.
create table public.skills (
  id uuid primary key default gen_random_uuid(),
  area_code text not null references public.learning_areas (code),
  name text not null check (char_length(name) between 1 and 80),
  first_grade smallint not null references public.grades (number),
  last_grade smallint not null references public.grades (number),
  position smallint not null,
  unique (area_code, name),
  check (first_grade <= last_grade)
);

insert into public.skills (area_code, name, first_grade, last_grade, position) values
  ('language', 'Localizar información', 1, 12, 1),
  ('language', 'Interpretar y relacionar', 1, 12, 2),
  ('language', 'Reflexionar', 5, 12, 3),
  ('math', 'Números y operaciones', 1, 12, 1),
  ('math', 'Patrones y álgebra', 1, 6, 2),
  ('math', 'Álgebra y funciones', 7, 12, 3),
  ('math', 'Geometría', 1, 12, 4),
  ('math', 'Medición', 1, 6, 5),
  ('math', 'Datos y probabilidades', 1, 6, 6),
  ('math', 'Probabilidad y estadística', 7, 12, 7);

-- Objetivos de aprendizaje (OA) de cada asignatura y nivel. Los textos oficiales
-- se cargan en la etapa 6, junto con las preguntas de cada nivel.
create table public.learning_objectives (
  id uuid primary key default gen_random_uuid(),
  area_code text not null references public.learning_areas (code),
  grade smallint not null references public.grades (number),
  code text not null check (char_length(code) between 1 and 20),
  description text not null check (char_length(description) between 1 and 2000),
  unique (area_code, grade, code)
);

-- La materia de un profesor puede indicar a qué asignatura corresponde.
-- Es opcional: así caben talleres, y las materias que ya existen siguen igual.
alter table public.subjects
  add column area_code text references public.learning_areas (code);
create index subjects_area_code_idx on public.subjects (area_code);
grant update (area_code) on public.subjects to authenticated;

-- Seguridad por filas: quien inició sesión puede leer; nadie escribe desde la app.
alter table public.grades enable row level security;
alter table public.learning_areas enable row level security;
alter table public.skills enable row level security;
alter table public.learning_objectives enable row level security;

create policy "Leer niveles" on public.grades
  for select to authenticated using (true);
create policy "Leer asignaturas" on public.learning_areas
  for select to authenticated using (true);
create policy "Leer habilidades" on public.skills
  for select to authenticated using (true);
create policy "Leer objetivos de aprendizaje" on public.learning_objectives
  for select to authenticated using (true);

revoke insert, update, delete, truncate
  on public.grades, public.learning_areas, public.skills, public.learning_objectives
  from authenticated, anon;
