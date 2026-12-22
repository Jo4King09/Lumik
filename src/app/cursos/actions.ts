"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireStudent, requireTeacher, text, type FormState } from "@/lib/actions";

export async function createUnit(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireTeacher();
  const courseId = text(formData, "course_id");
  const title = text(formData, "title");

  if (!title) return { error: "Escribe el nombre de la unidad, por ejemplo Fracciones." };
  if (title.length > 80) return { error: "El nombre es muy largo (máximo 80 caracteres)." };

  const supabase = await createClient();
  const { data: last } = await supabase
    .from("units")
    .select("position")
    .eq("course_id", courseId)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { error } = await supabase
    .from("units")
    .insert({ course_id: courseId, title, position: (last?.position ?? -1) + 1 });
  if (error) return { error: "No pudimos crear la unidad. Intenta de nuevo." };

  revalidatePath(`/cursos/${courseId}`);
  return { ok: true };
}

/** Sube o baja una unidad un lugar, intercambiándola con su vecina. */
export async function moveUnit(formData: FormData) {
  await requireTeacher();
  const unitId = text(formData, "unit_id");
  const direction = text(formData, "direction") === "up" ? "up" : "down";

  const supabase = await createClient();
  const { data: unit } = await supabase
    .from("units")
    .select("id, course_id, position")
    .eq("id", unitId)
    .maybeSingle();
  if (!unit) return;

  const { data: neighbor } = await supabase
    .from("units")
    .select("id, position")
    .eq("course_id", unit.course_id)
    .filter("position", direction === "up" ? "lt" : "gt", unit.position)
    .order("position", { ascending: direction === "down" })
    .limit(1)
    .maybeSingle();
  if (!neighbor) return;

  await supabase.from("units").update({ position: neighbor.position }).eq("id", unit.id);
  await supabase.from("units").update({ position: unit.position }).eq("id", neighbor.id);
  revalidatePath(`/cursos/${unit.course_id}`);
}

export async function joinCourse(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireStudent();
  const code = text(formData, "code").toUpperCase().replace(/\s/g, "");
  if (!/^[A-Z2-9]{6}$/.test(code)) return { error: "El código tiene 6 letras o números. Revísalo con tu profesor." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("join_course", { code });
  if (error || !data) {
    return { error: error?.message === "code_not_found" ? "No encontramos un curso con ese código." : "No pudimos unirte al curso. Intenta de nuevo." };
  }

  revalidatePath("/inicio");
  redirect(`/cursos/${data}`);
}
