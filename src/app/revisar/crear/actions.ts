"use server";

import { revalidatePath } from "next/cache";
import { AiError } from "@/lib/ai/client";
import { createQuestions, type AiQuestionSet } from "@/lib/ai/questions";
import { requireReviewer } from "@/lib/auth";
import { text } from "@/lib/actions";
import { DIFFICULTIES } from "@/lib/questions";
import { GRADES } from "@/lib/subjects";
import { createClient } from "@/lib/supabase/server";

export type CreateState = { error?: string; ok?: boolean; saved?: number; discarded?: number };

const COUNT = 5;

export async function createWithAi(_prev: CreateState, formData: FormData): Promise<CreateState> {
  await requireReviewer();
  const skillId = text(formData, "skill");
  const grade = Number(text(formData, "grade"));
  const difficulty = Number(text(formData, "difficulty"));
  if (!GRADES[grade - 1]) return { error: "Elige el nivel." };
  if (!DIFFICULTIES[difficulty - 1]) return { error: "Elige la dificultad." };
  if (!skillId) return { error: "Elige la habilidad." };

  const supabase = await createClient();
  const { data: skill } = await supabase
    .from("skills")
    .select("id, name, first_grade, last_grade, learning_areas (code, name)")
    .eq("id", skillId)
    .maybeSingle();
  if (!skill?.learning_areas) return { error: "Elige la habilidad." };
  if (grade < skill.first_grade || grade > skill.last_grade) {
    return { error: `"${skill.name}" no se usa en ${GRADES[grade - 1]}. Elige otra habilidad.` };
  }

  const { data: recent } = await supabase
    .from("questions")
    .select("prompt")
    .eq("skill_id", skill.id)
    .eq("grade", grade)
    .order("created_at", { ascending: false })
    .limit(30);

  let set: AiQuestionSet;
  try {
    set = await createQuestions({
      areaCode: skill.learning_areas.code,
      area: skill.learning_areas.name,
      grade: GRADES[grade - 1],
      skill: skill.name,
      difficulty: DIFFICULTIES[difficulty - 1],
      count: COUNT,
      avoid: (recent ?? []).map((q) => q.prompt),
    });
  } catch (error) {
    if (error instanceof AiError) return { error: error.message };
    throw error;
  }
  if (set.items.length === 0) {
    return { error: "Ninguna pregunta pasó la comprobación. Intenta de nuevo." };
  }

  const { data: saved, error } = await supabase.rpc("add_ai_questions", {
    target_skill: skill.id,
    target_grade: grade,
    target_difficulty: difficulty,
    passage: set.passage,
    items: set.items,
  });
  if (error) return { error: "No pudimos guardar las preguntas. Intenta de nuevo." };

  revalidatePath("/revisar");
  return { ok: true, saved, discarded: set.discarded };
}
