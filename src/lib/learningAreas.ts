import "server-only";
import { createClient } from "@/lib/supabase/server";

/** Asignaturas del currículum, en el orden en que se muestran. */
export async function getLearningAreas() {
  const supabase = await createClient();
  const { data } = await supabase.from("learning_areas").select("code, name").order("position");
  return data ?? [];
}
