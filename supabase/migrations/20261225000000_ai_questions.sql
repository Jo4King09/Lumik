-- Guardar en el banco las preguntas que crea la IA, con su lectura si la tienen.

alter table public.questions add column made_by_ai boolean not null default false;

-- items: [{"kind", "prompt", "content", "answer", "explanation"}]
-- passage: {"title", "body"} o null. Devuelve cuántas preguntas guardó.
create function public.add_ai_questions(
  target_skill uuid,
  target_grade int,
  target_difficulty int,
  passage jsonb,
  items jsonb
)
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  area text;
  new_passage uuid;
  new_question uuid;
  item jsonb;
  saved int := 0;
begin
  if not public.is_reviewer() then
    raise exception 'only_reviewers' using errcode = '42501';
  end if;
  if jsonb_array_length(items) not between 1 and 20 then
    raise exception 'invalid_items' using errcode = 'P0001';
  end if;
  select s.area_code into area from public.skills s where s.id = target_skill;
  if area is null then
    raise exception 'skill_not_found' using errcode = 'P0002';
  end if;

  if passage ->> 'body' is not null then
    insert into public.passages (title, body, source)
    values (passage ->> 'title', passage ->> 'body', 'Texto original creado con IA para Lumik')
    returning id into new_passage;
  end if;

  for item in select * from jsonb_array_elements(items) loop
    if not public.is_valid_question(
      (item ->> 'kind')::public.question_kind, item ->> 'prompt', item -> 'content', item -> 'answer'
    ) then
      raise exception 'invalid_question' using errcode = 'P0001';
    end if;
    insert into public.questions
      (area_code, grade, skill_id, passage_id, kind, prompt, content, difficulty, made_by_ai)
    values (
      area, target_grade, target_skill, new_passage, (item ->> 'kind')::public.question_kind,
      item ->> 'prompt', item -> 'content', target_difficulty, true
    ) returning id into new_question;
    insert into public.question_answers (question_id, answer, explanation)
    values (new_question, item -> 'answer', nullif(trim(item ->> 'explanation'), ''));
    saved := saved + 1;
  end loop;
  return saved;
end;
$$;
revoke execute on function public.add_ai_questions(uuid, int, int, jsonb, jsonb) from public, anon;
grant execute on function public.add_ai_questions(uuid, int, int, jsonb, jsonb) to authenticated;
