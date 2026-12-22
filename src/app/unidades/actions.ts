"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireStudent, requireTeacher, text, type FormState } from "@/lib/actions";
import { FILES_BUCKET, parseFilePath } from "@/lib/files";
import { isContentKind, youtubeId } from "@/lib/units";

function isHttpsUrl(value: string) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

/** Archivo ya subido por el navegador a la carpeta de esta unidad, si viene uno. */
function uploadedFile(formData: FormData) {
  const path = text(formData, "file_path");
  const parsed = parseFilePath(path);
  if (!parsed || parsed.unitId !== text(formData, "unit_id")) return null;
  return { path, name: text(formData, "file_name").slice(0, 200) || "Archivo", kind: parsed.kind };
}

/** Si no se pudo guardar, borra el archivo que ya se había subido. */
async function discardOnError(formData: FormData, result: FormState) {
  const file = uploadedFile(formData);
  if (result.error && file) {
    const supabase = await createClient();
    await supabase.storage.from(FILES_BUCKET).remove([file.path]);
  }
  return result;
}

export async function createContent(_prev: FormState, formData: FormData): Promise<FormState> {
  return discardOnError(formData, await saveContent(formData));
}

async function saveContent(formData: FormData): Promise<FormState> {
  await requireTeacher();
  const unitId = text(formData, "unit_id");
  const kind = text(formData, "kind");
  const title = text(formData, "title");
  const body = text(formData, "body");
  const url = text(formData, "url");
  const file = uploadedFile(formData);
  const isFile = kind === "pdf" || kind === "image";

  if (!isContentKind(kind)) return { error: "Elige qué tipo de contenido vas a subir." };
  if (!title) return { error: "Ponle un título al contenido." };
  if (title.length > 120) return { error: "El título es muy largo (máximo 120 caracteres)." };

  if (kind === "text") {
    if (!body) return { error: "Escribe el texto que leerán tus alumnos." };
    if (body.length > 5000) return { error: "El texto es muy largo (máximo 5.000 caracteres)." };
  } else if (isFile) {
    if (file?.kind !== kind) return { error: kind === "pdf" ? "Elige un archivo PDF." : "Elige una imagen JPG, PNG o WebP." };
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
    url: kind === "text" || isFile ? null : url,
    file_path: isFile ? file?.path : null,
    file_name: isFile ? file?.name : null,
  });
  if (error) return { error: "No pudimos guardar el contenido. Intenta de nuevo." };

  revalidatePath(`/unidades/${unitId}`);
  return { ok: true };
}

async function removeFiles(rows: { file_path: string | null }[] | null) {
  const paths = (rows ?? []).flatMap((row) => (row.file_path ? [row.file_path] : []));
  if (paths.length === 0) return;
  const supabase = await createClient();
  await supabase.storage.from(FILES_BUCKET).remove(paths);
}

export async function deleteContent(formData: FormData) {
  await requireTeacher();
  const id = text(formData, "id");
  const unitId = text(formData, "unit_id");
  const supabase = await createClient();
  const { data } = await supabase.from("contents").delete().eq("id", id).select("file_path");
  await removeFiles(data);
  revalidatePath(`/unidades/${unitId}`);
}

export async function createAssignment(_prev: FormState, formData: FormData): Promise<FormState> {
  return discardOnError(formData, await saveAssignment(formData));
}

async function saveAssignment(formData: FormData): Promise<FormState> {
  await requireTeacher();
  const unitId = text(formData, "unit_id");
  const title = text(formData, "title");
  const instructions = text(formData, "instructions");
  const file = uploadedFile(formData);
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
    file_path: file?.path ?? null,
    file_name: file?.name ?? null,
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
  const { data } = await supabase.from("assignments").delete().eq("id", id).select("file_path");
  await removeFiles(data);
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
