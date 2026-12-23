"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireReviewer } from "@/lib/auth";
import { text, type FormState } from "@/lib/actions";
import { fromDraft, isQuestionStatus } from "@/lib/questions";
import { createClient } from "@/lib/supabase/server";

function texts(formData: FormData, key: string) {
  return formData.getAll(key).map((value) => (typeof value === "string" ? value.trim() : ""));
}

export async function reviewQuestion(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireReviewer();
  const id = text(formData, "id");
  const prompt = text(formData, "prompt");
  const explanation = text(formData, "explanation");
  const difficulty = Number(text(formData, "difficulty"));
  const status = text(formData, "status");

  if (!isQuestionStatus(status)) return { error: "Elige qué hacer con la pregunta." };
  if (!prompt) return { error: "Escribe el enunciado." };
  if (prompt.length > 600) return { error: "El enunciado es muy largo (máximo 600 caracteres)." };
  if (explanation.length > 600) return { error: "La explicación es muy larga (máximo 600 caracteres)." };
  if (![1, 2, 3].includes(difficulty)) return { error: "Elige la dificultad." };

  const supabase = await createClient();
  const { data: question } = await supabase.from("questions").select("kind").eq("id", id).maybeSingle();
  if (!question) return { error: "No encontramos esta pregunta." };

  const right = texts(formData, "right");
  const result = fromDraft(question.kind, prompt, {
    options: texts(formData, "option"),
    correct: Number(formData.get("correct") ?? -1),
    accepted: text(formData, "accepted").split("\n").map((line) => line.trim()).filter(Boolean),
    pairs: texts(formData, "left").map((left, i) => ({ left, right: right[i] ?? "" })),
  });
  if ("error" in result) return result;

  const { error } = await supabase.rpc("review_question", {
    target: id,
    new_prompt: prompt,
    new_content: result.content,
    new_answer: result.answer,
    new_explanation: explanation,
    new_difficulty: difficulty,
    new_status: status,
  });
  if (error) return { error: "No pudimos guardar la pregunta. Intenta de nuevo." };

  revalidatePath("/revisar");
  revalidatePath(`/revisar/${id}`);
  if (status === "draft") return { ok: true };
  redirect("/revisar");
}
