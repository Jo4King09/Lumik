import type { Json, Enums } from "@/lib/supabase/database.types";

export type QuestionKind = Enums<"question_kind">;

export const QUESTION_KINDS: Record<QuestionKind, string> = {
  choice: "Elegir la respuesta",
  fill: "Completar",
  match: "Unir parejas",
};

export function isQuestionKind(value: string): value is QuestionKind {
  return Object.hasOwn(QUESTION_KINDS, value);
}

export const DIFFICULTIES = ["Fácil", "Media", "Difícil"] as const;

/** Lo que edita el profesor. En "match", cada pareja va en su orden correcto. */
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

/** Elementos que se ven en una pregunta: opciones, o los dos lados de las parejas. */
export function questionItems(content: Json) {
  return {
    options: strings(field(content, "options")),
    left: strings(field(content, "left")),
    right: strings(field(content, "right")),
  };
}

function matchText(content: Json, positions: string[]) {
  const { left, right } = questionItems(content);
  return left.map((item, i) => `${item} → ${right[Number(positions[i])] ?? "sin responder"}`).join(" · ");
}

/** La respuesta correcta, para leerla. */
export function correctText(kind: QuestionKind, content: Json, answer: Json): string {
  if (kind === "choice") return questionItems(content).options[Number(field(answer, "correct"))] ?? "";
  if (kind === "fill") return strings(field(answer, "accepted")).join(" o ");
  return matchText(content, strings(field(answer, "pairs")));
}

/** Lo que respondió un alumno, para leerlo. */
export function givenText(kind: QuestionKind, content: Json, given: Json | undefined): string {
  if (given === undefined || given === null) return "Sin responder";
  if (kind === "choice") return questionItems(content).options[Number(given)] ?? "Sin responder";
  if (kind === "fill") return String(given) || "Sin responder";
  return matchText(content, strings(given));
}

/** Lee un valor de un objeto guardado por id de pregunta (respuestas o resultados). */
export function byQuestion(json: Json, questionId: string): Json | undefined {
  return field(json, questionId);
}
