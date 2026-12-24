"use server";

import { revalidatePath } from "next/cache";
import { requireStudent, text, type FormState } from "@/lib/actions";
import { parseGrade } from "@/lib/subjects";
import { createClient } from "@/lib/supabase/server";

export async function saveGrade(_prev: FormState, formData: FormData): Promise<FormState> {
  const profile = await requireStudent();
  const grade = parseGrade(text(formData, "grade"));
  if (!grade) return { error: "Elige en qué nivel estás." };

  const supabase = await createClient();
  const { data, error } = await supabase.from("profiles").update({ grade }).eq("id", profile.id).select("id");
  if (error || !data?.length) return { error: "No pudimos guardar tu nivel. Intenta de nuevo." };

  revalidatePath("/inicio");
  return { ok: true };
}
