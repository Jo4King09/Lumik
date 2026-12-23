import type { Json, Enums } from "@/lib/supabase/database.types";

export type QuestionKind = Enums<"question_kind">;
export type QuestionStatus = Enums<"question_status">;

export const QUESTION_KINDS: Record<QuestionKind, string> = {
  choice: "Elegir la respuesta",
  fill: "Completar",
  match: "Unir parejas",
};

export function isQuestionKind(value: string): value is QuestionKind {
  return Object.hasOwn(QUESTION_KINDS, value);
}

export const QUESTION_STATUSES: Record<QuestionStatus, { label: string; plural: string }> = {
  draft: { label: "Borrador", plural: "Por revisar" },
  approved: { label: "Aprobada", plural: "Aprobadas" },
  discarded: { label: "Descartada", plural: "Descartadas" },
};

export function isQuestionStatus(value: unknown): value is QuestionStatus {
  return typeof value === "string" && value in QUESTION_STATUSES;
}

export const DIFFICULTIES = ["Fácil", "Media", "Difícil"] as const;

/** Lo que edita quien revisa. En "match", cada pareja va en su orden correcto. */
export type QuestionDraft = {
  options: string[];
  correct: number;
  accepted: string[];
  pairs: { left: string; right: string }[];
};

function field(json: Json | undefined, key: string): Json | undefined {
  return json && typeof json === "object" && !Array.isArray(json) ? json[key] : undefined;
}

function strings(value: Json | undefined): string[] {
  return Array.isArray(value) ? value.map(String) : [];
}

/** Pasa lo guardado en la base de datos a lo que se edita en el formulario. */
export function toDraft(content: Json, answer: Json | undefined): QuestionDraft {
  const right = strings(field(content, "right"));
  const positions = strings(field(answer, "pairs")).map(Number);
  return {
    options: strings(field(content, "options")),
    correct: Number(field(answer, "correct") ?? 0),
    accepted: strings(field(answer, "accepted")),
    pairs: strings(field(content, "left")).map((left, i) => ({ left, right: right[positions[i]] ?? "" })),
  };
}

/** Pasa lo editado a la forma que guarda la base de datos, o dice qué falta. */
export function fromDraft(
  kind: QuestionKind,
  prompt: string,
  draft: QuestionDraft,
): { content: Json; answer: Json } | { error: string } {
  if (kind === "choice") {
    const options = draft.options.filter(Boolean);
    const chosen = draft.options[draft.correct];
    if (options.length < 2) return { error: "Escribe al menos 2 opciones." };
    if (new Set(options).size < options.length) return { error: "Hay opciones repetidas." };
    if (!chosen) return { error: "Marca cuál es la opción correcta." };
    return { content: { options }, answer: { correct: options.indexOf(chosen) } };
  }
  if (kind === "fill") {
    if (!prompt.includes("___")) return { error: "Escribe ___ (tres guiones bajos) donde va la respuesta." };
    if (draft.accepted.length === 0) return { error: "Escribe al menos una respuesta correcta." };
    if (draft.accepted.length > 10) return { error: "Puedes aceptar hasta 10 respuestas." };
    return { content: {}, answer: { accepted: draft.accepted } };
  }

  const pairs = draft.pairs.filter((p) => p.left || p.right);
  if (pairs.length < 3) return { error: "Escribe al menos 3 parejas." };
  if (pairs.some((p) => !p.left || !p.right)) return { error: "Hay una pareja incompleta." };
  const left = pairs.map((p) => p.left);
  // En orden alfabético, para que la posición no delate la respuesta.
  const right = pairs.map((p) => p.right).sort((a, b) => a.localeCompare(b, "es"));
  if (new Set(left).size < left.length || new Set(right).size < right.length) {
    return { error: "Hay elementos repetidos en las parejas." };
  }
  return { content: { left, right }, answer: { pairs: pairs.map((p) => right.indexOf(p.right)) } };
}
