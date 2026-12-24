"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AiError } from "@/lib/ai/client";
import { createQuestions, type AiQuestionSet } from "@/lib/ai/questions";
import { requireStudent, requireTeacher, text, type FormState } from "@/lib/actions";
import { DIFFICULTIES, fromDraft, questionItems } from "@/lib/questions";
import { createClient } from "@/lib/supabase/server";
import type { Json } from "@/lib/supabase/database.types";

const QUESTION_COUNTS = [3, 5, 8];

function readDue(formData: FormData): { due: string } | { error: string } {
  const dueAt = new Date(text(formData, "due_at"));
  if (Number.isNaN(dueAt.getTime())) return { error: "Elige la fecha y hora del plazo." };
  if (dueAt.getTime() < Date.now()) return { error: "Ese plazo ya pasó. Elige una fecha futura." };
  return { due: dueAt.toISOString() };
}

export async function createActivity(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireTeacher();
  const title = text(formData, "title");
  if (!title) return { error: "Ponle un título a la actividad." };
  if (title.length > 120) return { error: "El título es muy largo (máximo 120 caracteres)." };
  const result = readDue(formData);
  if ("error" in result) return result;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("activities")
    .insert({ unit_id: text(formData, "unit_id"), title, due_at: result.due })
    .select("id")
    .single();
  if (error) return { error: "No pudimos crear la actividad. Intenta de nuevo." };
  redirect(`/actividades/${data.id}`);
}

export async function deleteActivity(formData: FormData) {
  await requireTeacher();
  const supabase = await createClient();
  const { data } = await supabase
    .from("activities")
    .delete()
    .eq("id", text(formData, "id"))
    .select("unit_id")
    .maybeSingle();
  redirect(data ? `/unidades/${data.unit_id}` : "/inicio");
}

const UPDATE_ERRORS: Record<string, string> = {
  due_in_past: "El plazo ya pasó. Cámbialo antes de publicar.",
  no_questions: "Agrega al menos una pregunta antes de publicar.",
  has_attempts: "Ya hay alumnos que respondieron, así que no puede volver a borrador.",
  activity_closed: "El plazo ya venció y los alumnos vieron las respuestas, así que no se puede cambiar.",
};

async function updateActivity(id: string, values: { due_at?: string; published_at?: string | null }): Promise<FormState> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("activities").update(values).eq("id", id).select("id");
  if (error || !data?.length) {
    return { error: UPDATE_ERRORS[error?.message ?? ""] ?? "No pudimos guardar el cambio. Intenta de nuevo." };
  }
  revalidatePath(`/actividades/${id}`);
  return { ok: true };
}

export async function changeDue(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireTeacher();
  const result = readDue(formData);
  if ("error" in result) return result;
  return updateActivity(text(formData, "id"), { due_at: result.due });
}

/** Publica la actividad o la devuelve a borrador. */
export async function setPublished(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireTeacher();
  const publish = text(formData, "publish") === "true";
  return updateActivity(text(formData, "id"), { published_at: publish ? new Date().toISOString() : null });
}

export type GenerateState = FormState & { saved?: number; discarded?: number };

export async function generateQuestions(_prev: GenerateState, formData: FormData): Promise<GenerateState> {
  await requireTeacher();
  const id = text(formData, "id");
  const topic = text(formData, "topic");
  const skillId = text(formData, "skill");
  const count = Number(text(formData, "count"));
  const difficulty = DIFFICULTIES[Number(text(formData, "difficulty")) - 1];
  if (!difficulty) return { error: "Elige la dificultad." };
  if (!QUESTION_COUNTS.includes(count)) return { error: "Elige cuántas preguntas crear." };
  if (!topic && !skillId) return { error: "Escribe de qué tema serán las preguntas." };
  if (topic.length > 300) return { error: "El tema es muy largo (máximo 300 caracteres)." };

  const supabase = await createClient();
  const { data: activity } = await supabase
    .from("activities")
    .select(
      "id, published_at, activity_questions (count), units (course_id, courses (grade, subjects (name, area_code, learning_areas (name))))",
    )
    .eq("id", id)
    .maybeSingle();
  const course = activity?.units?.courses;
  const subject = course?.subjects;
  if (!activity?.units || !course || !subject) return { error: "No encontramos esta actividad." };
  if (activity.published_at) return { error: "La actividad ya está publicada. Vuelve a borrador para agregar preguntas." };
  if ((activity.activity_questions?.[0]?.count ?? 0) + count > 30) {
    return { error: "Una actividad puede tener hasta 30 preguntas." };
  }

  const [{ data: skill }, { data: recent }] = await Promise.all([
    skillId && subject.area_code
      ? supabase.from("skills").select("name").eq("id", skillId).eq("area_code", subject.area_code).maybeSingle()
      : { data: null },
    // Lo último que se preguntó en este curso, para no repetirlo.
    supabase
      .from("activity_questions")
      .select("prompt, activities!inner (created_at, units!inner (course_id))")
      .eq("activities.units.course_id", activity.units.course_id)
      .order("activities(created_at)", { ascending: false })
      .limit(40),
  ]);

  let set: AiQuestionSet;
  try {
    set = await createQuestions({
      area: subject.learning_areas?.name ?? subject.name,
      grade: course.grade,
      skill: skill?.name,
      topic,
      difficulty,
      count,
      withPassage: formData.get("passage") === "on",
      avoid: (recent ?? []).map((q) => q.prompt),
    });
  } catch (error) {
    if (error instanceof AiError) return { error: error.message };
    throw error;
  }
  if (set.items.length === 0) return { error: "Ninguna pregunta pasó la comprobación. Intenta de nuevo." };

  const { data: saved, error } = await supabase.rpc("add_activity_questions", {
    target_activity: id,
    passage: set.passage,
    items: set.items,
  });
  if (error) return { error: "No pudimos guardar las preguntas. Intenta de nuevo." };

  revalidatePath(`/actividades/${id}`);
  return { ok: true, saved, discarded: set.discarded };
}

function texts(formData: FormData, key: string) {
  return formData.getAll(key).map((value) => (typeof value === "string" ? value.trim() : ""));
}

export async function saveQuestion(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireTeacher();
  const id = text(formData, "id");
  const prompt = text(formData, "prompt");
  const explanation = text(formData, "explanation");
  if (!prompt) return { error: "Escribe el enunciado." };
  if (prompt.length > 600) return { error: "El enunciado es muy largo (máximo 600 caracteres)." };
  if (explanation.length > 600) return { error: "La explicación es muy larga (máximo 600 caracteres)." };

  const supabase = await createClient();
  const { data: question } = await supabase
    .from("activity_questions")
    .select("kind, activity_id")
    .eq("id", id)
    .maybeSingle();
  if (!question) return { error: "No encontramos esta pregunta." };

  const right = texts(formData, "right");
  const result = fromDraft(question.kind, prompt, {
    options: texts(formData, "option"),
    correct: Number(formData.get("correct") ?? -1),
    accepted: text(formData, "accepted").split("\n").map((line) => line.trim()).filter(Boolean),
    pairs: texts(formData, "left").map((left, i) => ({ left, right: right[i] ?? "" })),
  });
  if ("error" in result) return result;

  const { error } = await supabase.rpc("save_activity_question", {
    target: id,
    new_prompt: prompt,
    new_content: result.content,
    new_answer: result.answer,
    new_explanation: explanation,
  });
  if (error) return { error: "No pudimos guardar la pregunta. Si ya publicaste la actividad, vuelve a borrador." };

  revalidatePath(`/actividades/${question.activity_id}`);
  redirect(`/actividades/${question.activity_id}`);
}

export async function deleteQuestion(formData: FormData) {
  await requireTeacher();
  const supabase = await createClient();
  await supabase.from("activity_questions").delete().eq("id", text(formData, "id"));
  revalidatePath(`/actividades/${text(formData, "activity_id")}`);
}

export async function submitActivity(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireStudent();
  const id = text(formData, "id");
  const supabase = await createClient();
  const { data: questions } = await supabase
    .from("activity_questions")
    .select("id, kind, content")
    .eq("activity_id", id);
  if (!questions?.length) return { error: "No encontramos esta actividad." };

  const given: Record<string, Json> = {};
  for (const { id: questionId, kind, content } of questions) {
    const values =
      kind === "match"
        ? questionItems(content).left.map((_, i) => text(formData, `${questionId}-${i}`))
        : [text(formData, questionId)];
    if (values.some((value) => !value)) return { error: "Te falta responder alguna pregunta." };
    if (kind === "fill") given[questionId] = values[0].slice(0, 200);
    else given[questionId] = kind === "choice" ? Number(values[0]) : values.map(Number);
  }

  const { error } = await supabase.rpc("submit_activity", { target_activity: id, given });
  if (error?.message === "activity_closed") return { error: "El plazo ya venció." };
  if (error?.message === "already_submitted") return { error: "Ya habías enviado esta actividad. Recarga la página." };
  if (error) return { error: "No pudimos enviar tus respuestas. Intenta de nuevo." };

  revalidatePath(`/actividades/${id}`);
  return { ok: true };
}
