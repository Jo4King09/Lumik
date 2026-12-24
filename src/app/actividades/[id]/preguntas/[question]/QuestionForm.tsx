"use client";

import { FormError } from "@/components/FormError";
import { useFormAction } from "@/components/useFormAction";
import { type QuestionDraft, type QuestionKind } from "@/lib/questions";
import { saveQuestion } from "../../../actions";
import { fieldClass, labelClass } from "../../../styles";

type QuestionFormProps = {
  id: string;
  kind: QuestionKind;
  prompt: string;
  explanation: string;
  draft: QuestionDraft;
};

export function QuestionForm({ id, kind, prompt, explanation, draft }: QuestionFormProps) {
  const { state, pending, formRef, onSubmit } = useFormAction(saveQuestion, { reset: false });

  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-6">
      <input type="hidden" name="id" value={id} />

      <label className="block">
        <span className={labelClass}>
          {kind === "fill" ? "Enunciado (escribe ___ donde va la respuesta)" : "Enunciado"}
        </span>
        <textarea name="prompt" required maxLength={600} rows={3} defaultValue={prompt} className={fieldClass} />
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
                  className={fieldClass}
                />
              </div>
            ))}
          </div>
        </fieldset>
      )}

      {kind === "fill" && (
        <label className="block">
          <span className={labelClass}>Respuestas correctas (una por línea)</span>
          <textarea name="accepted" required rows={3} defaultValue={draft.accepted.join("\n")} className={fieldClass} />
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
                  className={fieldClass}
                />
                <input
                  name="right"
                  aria-label={`Pareja ${i + 1}, lado derecho`}
                  maxLength={120}
                  defaultValue={draft.pairs[i]?.right ?? ""}
                  className={fieldClass}
                />
              </div>
            ))}
          </div>
        </fieldset>
      )}

      <label className="block">
        <span className={labelClass}>Explicación (opcional, se muestra después de contestar)</span>
        <textarea name="explanation" maxLength={600} rows={2} defaultValue={explanation} className={fieldClass} />
      </label>

      <FormError message={state.error} />
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-night-900 px-7 py-3.5 font-semibold text-white transition hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-70"
      >
        {pending ? "Guardando…" : "Guardar pregunta"}
      </button>
    </form>
  );
}
