-- Borra el banco de preguntas compartido. Lo reemplazaron las actividades: ahora
-- cada pregunta vive en activity_questions. NO se puede deshacer.
-- Siguen en uso, y por eso no se tocan: question_kind, is_valid_question, grades,
-- learning_areas y skills. learning_objectives se llena en la etapa 6.
-- Va sin "cascade": si algo todavía depende de esto, falla y no borra nada.

begin;

drop function public.add_ai_questions(uuid, int, int, jsonb, jsonb);
drop function public.review_question(uuid, text, jsonb, jsonb, text, int, public.question_status);

drop table public.question_answers, public.questions, public.passages;

drop function public.guard_question();
drop function public.guard_question_answer();
drop type public.question_status;
alter table public.skills drop constraint skills_id_area_key;

-- Ya no hay revisores.
drop function public.is_reviewer();
alter table public.profiles drop column is_reviewer;

commit;
