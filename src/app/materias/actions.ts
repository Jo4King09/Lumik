"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getCurrentProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { GRADES, isSubjectColor } from "@/lib/subjects";

export type FormState = { error?: string; ok?: boolean };

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

async function requireTeacher() {
  const profile = await getCurrentProfile();
  if (profile.role !== "teacher") redirect("/inicio");
  return profile;
}

export async function createSubject(_prev: FormState, formData: FormData): Promise<FormState> {
  const profile = await requireTeacher();
  const name = text(formData, "name");
  const description = text(formData, "description");
  const color = text(formData, "color");

  if (!name) return { error: "Escribe el nombre de la materia." };
  if (name.length > 60) return { error: "El nombre es muy largo (máximo 60 caracteres)." };
  if (description.length > 280) return { error: "La descripción es muy larga (máximo 280 caracteres)." };
  if (!isSubjectColor(color)) return { error: "Elige un color." };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("subjects")
    .insert({ teacher_id: profile.id, name, description: description || null, color })
    .select("id")
    .single();
  if (error || !data) return { error: "No pudimos crear la materia. Intenta de nuevo." };

  revalidatePath("/inicio");
  redirect(`/materias/${data.id}`);
}

export async function createCourse(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireTeacher();
  const subjectId = text(formData, "subject_id");
  const name = text(formData, "name");
  const grade = text(formData, "grade");

  if (!name) return { error: "Escribe el nombre del curso, por ejemplo 7°B 2027." };
  if (name.length > 60) return { error: "El nombre es muy largo (máximo 60 caracteres)." };
  if (!(GRADES as readonly string[]).includes(grade)) return { error: "Elige el nivel del curso." };

  const supabase = await createClient();
  const { error } = await supabase.from("courses").insert({ subject_id: subjectId, name, grade });
  if (error) return { error: "No pudimos crear el curso. Intenta de nuevo." };

  revalidatePath(`/materias/${subjectId}`);
  revalidatePath("/inicio");
  return { ok: true };
}
