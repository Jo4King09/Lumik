"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireStudent, requireTeacher, text, type FormState } from "@/lib/actions";
import { isContentKind, youtubeId } from "@/lib/units";

function isHttpsUrl(value: string) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export async function createContent(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireTeacher();
  const unitId = text(formData, "unit_id");
  const kind = text(formData, "kind");
  const title = text(formData, "title");
  const body = text(formData, "body");
  const url = text(formData, "url");

  if (!isContentKind(kind)) return { error: "Elige qué tipo de contenido vas a subir." };
  if (!title) return { error: "Ponle un título al contenido." };
  if (title.length > 120) return { error: "El título es muy largo (máximo 120 caracteres)." };

  if (kind === "text") {
    if (!body) return { error: "Escribe el texto que leerán tus alumnos." };
    if (body.length > 5000) return { error: "El texto es muy largo (máximo 5.000 caracteres)." };
  } else {
    if (!isHttpsUrl(url) || url.length > 500) {
      return { error: "Pega un enlace completo que empiece con https://" };
    }
    if (kind === "video" && !youtubeId(url)) {
      return { error: "Ese enlace no parece un video de YouTube. Cópialo desde el botón Compartir." };
    }
  }

  const supabase = await createClient();
  const { error } = await supabase.from("contents").insert({
    unit_id: unitId,
    kind,
    title,
    body: kind === "text" ? body : body || null,
    url: kind === "text" ? null : url,
  });
  if (error) return { error: "No pudimos guardar el contenido. Intenta de nuevo." };

  revalidatePath(`/unidades/${unitId}`);
  return { ok: true };
}

export async function deleteContent(formData: FormData) {
  await requireTeacher();
  const id = text(formData, "id");
  const unitId = text(formData, "unit_id");
  const supabase = await createClient();
  await supabase.from("contents").delete().eq("id", id);
  revalidatePath(`/unidades/${unitId}`);
}

export async function createAssignment(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireTeacher();
  const unitId = text(formData, "unit_id");
  const title = text(formData, "title");
  const instructions = text(formData, "instructions");
  const dueAt = new Date(text(formData, "due_at"));

  if (!title) return { error: "Ponle un título a la tarea." };
  if (title.length > 120) return { error: "El título es muy largo (máximo 120 caracteres)." };
  if (instructions.length > 5000) return { error: "Las instrucciones son muy largas (máximo 5.000 caracteres)." };
  if (Number.isNaN(dueAt.getTime())) return { error: "Elige la fecha y hora de entrega." };
  if (dueAt.getTime() < Date.now()) return { error: "La fecha de entrega ya pasó. Elige una fecha futura." };

  const supabase = await createClient();
  const { error } = await supabase.from("assignments").insert({
    unit_id: unitId,
    title,
    instructions: instructions || null,
    due_at: dueAt.toISOString(),
  });
  if (error) return { error: "No pudimos crear la tarea. Intenta de nuevo." };

  revalidatePath(`/unidades/${unitId}`);
  return { ok: true };
}

export async function deleteAssignment(formData: FormData) {
  await requireTeacher();
  const id = text(formData, "id");
  const unitId = text(formData, "unit_id");
  const supabase = await createClient();
  await supabase.from("assignments").delete().eq("id", id);
  revalidatePath(`/unidades/${unitId}`);
}

export async function submitAssignment(_prev: FormState, formData: FormData): Promise<FormState> {
  const profile = await requireStudent();
  const assignmentId = text(formData, "assignment_id");
  const unitId = text(formData, "unit_id");
  const body = text(formData, "body");

  if (!body) return { error: "Escribe tu respuesta antes de entregar." };
  if (body.length > 5000) return { error: "Tu respuesta es muy larga (máximo 5.000 caracteres)." };

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("submissions")
    .select("id")
    .eq("assignment_id", assignmentId)
    .eq("student_id", profile.id)
    .maybeSingle();
  // Las políticas solo dejan entregar o corregir antes de la fecha y sin nota.
  const { data: saved, error } = existing
    ? await supabase.from("submissions").update({ body }).eq("id", existing.id).select("id")
    : await supabase.from("submissions").insert({ assignment_id: assignmentId, student_id: profile.id, body }).select("id");
  if (error || !saved?.length) return { error: "No pudimos entregar. Puede que la fecha ya haya pasado o que ya tenga nota." };

  revalidatePath(`/unidades/${unitId}`);
  revalidatePath("/inicio");
  return { ok: true };
}
