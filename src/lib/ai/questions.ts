import "server-only";
import { fromDraft, isQuestionKind, type QuestionKind } from "@/lib/questions";
import type { Json } from "@/lib/supabase/database.types";
import { askForJson } from "./client";

export type QuestionRequest = {
  area: string;
  grade: string;
  skill?: string;
  /** Lo que pide el profesor, con sus palabras. */
  topic?: string;
  /** Crear también una lectura, y que todas las preguntas salgan de ella. */
  withPassage: boolean;
  difficulty: string;
  count: number;
  /** Enunciados que ya existen, para que no los repita. */
  avoid: string[];
};

export type AiQuestion = { kind: QuestionKind; prompt: string; content: Json; answer: Json; explanation: string };
export type AiQuestionSet = { passage: { title: string; body: string } | null; items: AiQuestion[]; discarded: number };

const WRITER = `Eres un profesor chileno que escribe preguntas de práctica para estudiantes de 6 a 18 años, según el currículum de Chile.
Reglas:
- Español de Chile, claro y con vocabulario adecuado al nivel indicado.
- Todo es original. No copies pruebas SIMCE, libros ni textos existentes.
- Cada pregunta tiene una sola respuesta correcta, sin ambigüedad. Resuélvela antes de escribirla.
- Las opciones incorrectas son creíbles y de largo parecido. Varía la posición de la correcta.
- Usa coma decimal (3,5). Escribe las matemáticas como texto simple, sin LaTeX ni imágenes.
- Nada de violencia, sexo, drogas, marcas, política partidista ni personas reales.
Responde solo con un objeto JSON, sin texto alrededor:
{"passage": {"title": "...", "body": "..."} o null,
 "questions": [
  {"kind": "choice", "prompt": "...", "options": ["...", "...", "...", "..."], "correct": 0, "explanation": "..."},
  {"kind": "fill", "prompt": "Frase con ___ donde va la respuesta", "accepted": ["12", "doce"], "explanation": "..."},
  {"kind": "match", "prompt": "...", "pairs": [{"left": "...", "right": "..."}], "explanation": "..."}
 ]}
"correct" es la posición de la opción correcta, desde 0. "accepted" son formas de escribir la misma respuesta corta. "pairs" lleva de 3 a 5 parejas sin repetir elementos. "explanation" explica la respuesta en una o dos frases.`;

const CHECKER = `Eres un profesor chileno que revisa preguntas para estudiantes. Resuelve cada pregunta por tu cuenta, paso a paso, sin suponer que está bien hecha.
Marca "ok": false si tiene más de una respuesta correcta, ninguna, datos falsos, si no se puede contestar con lo que entrega o si no es adecuada para el nivel.
Responde solo con un objeto JSON, sin texto alrededor:
{"results": [{"id": 0, "ok": true, "answer": ...}]}
"answer" según el tipo: en "choice", la posición de la opción correcta desde 0; en "fill", el texto que va en ___; en "match", una lista con la posición en "right" que corresponde a cada elemento de "left", en orden.`;

type Fields = Record<string, unknown>;

function isFields(value: unknown): value is Fields {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function list(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function clean(value: unknown): string {
  return typeof value === "string" || typeof value === "number" ? String(value).trim() : "";
}

function toQuestion(raw: unknown): AiQuestion | null {
  if (!isFields(raw)) return null;
  const kind = clean(raw.kind);
  const prompt = clean(raw.prompt);
  const explanation = clean(raw.explanation);
  if (!isQuestionKind(kind) || !prompt || prompt.length > 600 || explanation.length > 600) return null;
  const options = list(raw.options).map(clean);
  if (options.length > 4) return null;
  const pairs = list(raw.pairs).filter(isFields).map((p) => ({ left: clean(p.left), right: clean(p.right) }));
  if (pairs.length > 5) return null;
  const result = fromDraft(kind, prompt, {
    options,
    correct: typeof raw.correct === "number" ? raw.correct : -1,
    accepted: list(raw.accepted).map(clean).filter(Boolean),
    pairs,
  });
  return "error" in result ? null : { kind, prompt, explanation, ...result };
}

function normalize(text: string) {
  return text.toLocaleLowerCase("es").replace(/\s+/g, " ").replace(/\.$/, "").trim();
}

/** ¿La respuesta de quien revisa es la misma que la de quien escribió? */
function sameAnswer(question: AiQuestion, given: unknown): boolean {
  const answer = question.answer as { correct?: number; accepted?: string[]; pairs?: number[] };
  if (question.kind === "choice") return clean(given) === String(answer.correct);
  if (question.kind === "fill") return (answer.accepted ?? []).map(normalize).includes(normalize(clean(given)));
  return JSON.stringify(list(given).map(Number)) === JSON.stringify(answer.pairs);
}

/**
 * Crea preguntas y las hace resolver otra vez sin mostrar la respuesta.
 * Solo devuelve las que coinciden.
 */
export async function createQuestions(request: QuestionRequest): Promise<AiQuestionSet> {
  const needsPassage = request.withPassage;
  const level = [
    `Nivel: ${request.grade}.`,
    `Asignatura: ${request.area}.`,
    request.skill && `Habilidad: ${request.skill}.`,
    request.topic && `Tema: ${request.topic}.`,
    `Dificultad: ${request.difficulty}.`,
  ].filter(Boolean).join(" ");

  const written = await askForJson(
    WRITER,
    [
      `Escribe ${request.count} preguntas. ${level}`,
      needsPassage
        ? "Primero escribe en passage una lectura original con título, de largo adecuado al nivel. Todas las preguntas se contestan con esa lectura y son de tipo choice."
        : "passage es null. Mezcla los tipos choice, fill y match según convenga.",
      request.avoid.length > 0 &&
        `Escribe preguntas distintas de estas, que ya existen:\n${request.avoid.map((p) => `- ${p}`).join("\n")}`,
    ].filter(Boolean).join("\n"),
  );
  if (!isFields(written)) return { passage: null, items: [], discarded: 0 };

  const drafts = list(written.questions).slice(0, request.count);
  const seen = new Set(request.avoid.map(normalize));
  const questions = drafts.map(toQuestion).filter((q): q is AiQuestion => {
    if (!q || seen.has(normalize(q.prompt))) return false;
    seen.add(normalize(q.prompt));
    return true;
  });

  const title = isFields(written.passage) ? clean(written.passage.title) : "";
  const body = isFields(written.passage) ? clean(written.passage.body) : "";
  const passage = needsPassage && title && title.length <= 120 && body && body.length <= 8000 ? { title, body } : null;
  if (questions.length === 0 || (needsPassage && !passage)) {
    return { passage: null, items: [], discarded: drafts.length };
  }

  const checked = await askForJson(
    CHECKER,
    `${level}\n${JSON.stringify({
      passage,
      questions: questions.map(({ kind, prompt, content }, id) => ({ id, kind, prompt, ...(content as object) })),
    })}`,
  );
  const results = isFields(checked) ? list(checked.results).filter(isFields) : [];
  const items = questions.filter((question, id) => {
    const result = results.find((r) => r.id === id);
    return result?.ok === true && sameAnswer(question, result.answer);
  });
  return { passage: items.length > 0 ? passage : null, items, discarded: drafts.length - items.length };
}
