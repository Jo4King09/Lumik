"use client";

import { FormError } from "@/components/FormError";
import { useFormAction } from "@/components/useFormAction";
import { DIFFICULTIES, type QuestionDraft, type QuestionKind } from "@/lib/questions";
import { reviewQuestion } from "../actions";

type ReviewFormProps = {
  id: string;
  kind: QuestionKind;
  prompt: string;
  difficulty: number;
  explanation: string;
  draft: QuestionDraft;
};

const inputClass =
  "w-full rounded-2xl bg-paper px-4 py-3 text-base text-night-900 shadow-[inset_0_0_0_1.5px_var(--color-night-100)] outline-none placeholder:text-night-500/60 focus:shadow-[inset_0_0_0_2px_var(--color-night-500)]";
const labelClass = "mb-1.5 block text-sm font-medium text-night-700";

export function ReviewForm({ id, kind, prompt, difficulty, explanation, draft }: ReviewFormProps) {
  const { state, pending, formRef, onSubmit } = useFormAction(reviewQuestion, { reset: false });

  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-6">
      <input type="hidden" name="id" value={id} />

      <label className="block">
        <span className={labelClass}>
          {kind === "fill" ? "Enunciado (escribe ___ donde va la respuesta)" : "Enunciado"}
        </span>
        <textarea name="prompt" required maxLength={600} rows={3} defaultValue={prompt} className={inputClass} />
      </label>

      {kind === "choice" && (
        <fieldset>
          <legend className={labelClass}>Opciones (marca la correcta)</legend>
          <div className="space-y-3">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-1">
                <label className="flex size-12 shrink-0 cursor-pointer items-center justify-center">
                  <span className="sr-only">La opción {i + 1} es la correcta</span>
                  <input
                    type="radio"
                    name="correct"
                    value={i}
                    defaultChecked={draft.correct === i}
                    className="size-5 accent-night-900"
                  />
                </label>
                <input
                  name="option"
                  aria-label={`Opción ${i + 1}`}
                  maxLength={200}
                  defaultValue={draft.options[i] ?? ""}
                  className={inputClass}
                />
              </div>
            ))}
          </div>
        </fieldset>
      )}

      {kind === "fill" && (
        <label className="block">
          <span className={labelClass}>Respuestas correctas (una por línea)</span>
          <textarea name="accepted" required rows={3} defaultValue={draft.accepted.join("\n")} className={inputClass} />
        </label>
      )}

      {kind === "match" && (
        <fieldset>
          <legend className={labelClass}>Parejas correctas (de 3 a 5)</legend>
          <div className="space-y-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="grid grid-cols-2 gap-3">
                <input
                  name="left"
                  aria-label={`Pareja ${i + 1}, lado izquierdo`}
                  maxLength={120}
                  defaultValue={draft.pairs[i]?.left ?? ""}
                  className={inputClass}
                />
                <input
                  name="right"
                  aria-label={`Pareja ${i + 1}, lado derecho`}
                  maxLength={120}
                  defaultValue={draft.pairs[i]?.right ?? ""}
                  className={inputClass}
                />
              </div>
            ))}
          </div>
        </fieldset>
      )}

      <label className="block">
        <span className={labelClass}>Explicación (opcional, se muestra después de contestar)</span>
        <textarea name="explanation" maxLength={600} rows={2} defaultValue={explanation} className={inputClass} />
      </label>

      <label className="block max-w-48">
        <span className={labelClass}>Dificultad</span>
        <select name="difficulty" defaultValue={difficulty} className={inputClass}>
          {DIFFICULTIES.map((label, i) => (
            <option key={label} value={i + 1}>
              {label}
            </option>
          ))}
        </select>
      </label>

      <FormError message={state.error} />
      <div className="flex flex-wrap items-center gap-3">
        {/* Primero el borrador: es lo que envía la tecla Enter. */}
        <button
          type="submit"
          name="status"
          value="draft"
          disabled={pending}
          className="rounded-full bg-night-100 px-6 py-3.5 font-semibold text-night-700 transition hover:bg-night-200 disabled:opacity-70"
        >
          Guardar borrador
        </button>
        <button
          type="submit"
          name="status"
          value="approved"
          disabled={pending}
          className="rounded-full bg-night-900 px-7 py-3.5 font-semibold text-white transition hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-70"
        >
          {pending ? "Guardando…" : "Aprobar"}
        </button>
        <button
          type="submit"
          name="status"
          value="discarded"
          disabled={pending}
          className="rounded-full px-6 py-3.5 font-semibold text-oops-700 transition hover:bg-oops-500/12 disabled:opacity-70"
        >
          Descartar
        </button>
        {state.ok && !pending && (
          <p role="status" className="text-sm font-semibold text-ok-700">Borrador guardado</p>
        )}
      </div>
    </form>
  );
}
