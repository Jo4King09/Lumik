"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireTeacher, text, type FormState } from "@/lib/actions";

export async function gradeSubmission(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireTeacher();
  const id = text(formData, "id");
  const assignmentId = text(formData, "assignment_id");
  const feedback = text(formData, "feedback");
  const grade = Number(text(formData, "grade").replace(",", "."));

  if (!Number.isFinite(grade) || grade < 1 || grade > 7) return { error: "La nota va de 1,0 a 7,0." };
  if (Math.round(grade * 10) !== grade * 10) return { error: "Usa un solo decimal, por ejemplo 6,5." };
  if (feedback.length > 1000) return { error: "El comentario es muy largo (máximo 1.000 caracteres)." };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("submissions")
    .update({ grade, feedback: feedback || null })
    .eq("id", id)
    .select("id");
  if (error || !data?.length) return { error: "No pudimos guardar la nota. Intenta de nuevo." };

  revalidatePath(`/tareas/${assignmentId}`);
  return { ok: true };
}
