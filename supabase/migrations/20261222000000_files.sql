-- Archivos (PDF e imágenes) en el contenido de una unidad y en las tareas.
-- Se guardan en un espacio privado, en la carpeta de su unidad: {unidad}/{archivo}.

alter type public.content_kind add value if not exists 'pdf';
alter type public.content_kind add value if not exists 'image';

alter table public.contents
  add column file_path text,
  add column file_name text check (char_length(file_name) between 1 and 200);

-- Se compara como texto porque un valor nuevo del enum no se puede usar
-- en la misma transacción que lo crea.
alter table public.contents drop constraint contents_check;
alter table public.contents add constraint contents_check check (
  (kind::text = 'text' and body is not null and url is null and file_path is null)
  or (kind::text in ('link', 'video') and url is not null and file_path is null)
  or (kind::text in ('pdf', 'image') and file_path is not null and file_name is not null and url is null)
);
alter table public.contents add constraint contents_file_in_unit
  check (file_path like unit_id::text || '/%');

alter table public.assignments
  add column file_path text,
  add column file_name text check (char_length(file_name) between 1 and 200),
  add constraint assignments_file_complete check ((file_path is null) = (file_name is null)),
  add constraint assignments_file_in_unit check (file_path like unit_id::text || '/%');

-- Espacio privado: máximo 50 MB por archivo, solo PDF e imágenes.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'materials', 'materials', false, 52428800,
  array['application/pdf', 'image/png', 'image/jpeg', 'image/webp']
);

-- Unidad a la que pertenece un archivo, o null si la ruta no es válida.
create function public.unit_of_file(file_path text)
returns uuid
language sql
immutable
set search_path = ''
as $$
  select case
    when file_path ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/[^/]+$'
    then split_part(file_path, '/', 1)::uuid
  end;
$$;

create policy "Profesor ve los archivos de sus unidades"
  on storage.objects for select to authenticated
  using (bucket_id = 'materials' and public.teaches_unit(public.unit_of_file(name)));

create policy "Profesor sube archivos a sus unidades"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'materials' and public.teaches_unit(public.unit_of_file(name)));

create policy "Profesor borra archivos de sus unidades"
  on storage.objects for delete to authenticated
  using (bucket_id = 'materials' and public.teaches_unit(public.unit_of_file(name)));

create policy "Alumno ve los archivos de sus cursos"
  on storage.objects for select to authenticated
  using (bucket_id = 'materials' and public.is_enrolled_in_unit(public.unit_of_file(name)));
