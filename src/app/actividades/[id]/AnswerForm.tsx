"use client";

import { Star } from "@/components/Star";
import { useFormAction } from "@/components/useFormAction";
import { questionItems, type QuestionKind } from "@/lib/questions";
import type { Json } from "@/lib/supabase/database.types";
import { submitActivity } from "../actions";
import { Passage } from "./Passage";

type Question = {
  id: string;
  kind: QuestionKind;
  prompt: string;
  content: Json;
  passageId: string | null;
  passage: { title: string; body: string } | null;
};

const fieldClass =
  "w-full rounded-2xl bg-night-950 px-4 py-3.5 text-lg text-white shadow-rim outline-none focus:shadow-[inset_0_0_0_2px_var(--color-glow-400)]";

export function AnswerForm({ activityId, questions }: { activityId: string; questions: Question[] }) {
  const { state, pending, formRef, onSubmit } = useFormAction(submitActivity, { reset: false });

  return (
    <form ref={formRef} onSubmit={onSubmit} className="mt-8 space-y-5">
      <input type="hidden" name="id" value={activityId} />
      {questions.map((question, i) => (
        <div key={question.id} className="space-y-5">
          {question.passage && question.passageId !== questions[i - 1]?.passageId && <Passage {...question.passage} />}
          <fieldset className="rounded-[24px] bg-white/5 p-6 shadow-rim">
            <legend className="float-left mb-4 w-full font-display text-2xl font-extrabold">
              {i + 1}. {question.prompt}
            </legend>
            <div className="clear-both">
              <Answer question={question} />
            </div>
          </fieldset>
        </div>
      ))}

      {state.error && (
        <p role="alert" className="rounded-2xl bg-oops-500/15 px-4 py-3 font-medium text-[#ffb3ab]">
          {state.error}
        </p>
      )}
      <p className="text-night-200">Revisa bien: solo puedes enviar una vez.</p>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center gap-2.5 rounded-full bg-glow-400 px-8 py-4 text-lg font-semibold text-night-950 shadow-halo-sm transition hover:-translate-y-0.5 hover:shadow-halo-lg disabled:translate-y-0 disabled:opacity-70"
      >
        <Star className="size-4" />
        {pending ? "Enviando…" : "Enviar respuestas"}
      </button>
    </form>
  );
}

function Answer({ question }: { question: Question }) {
  const { options, left, right } = questionItems(question.content);

  if (question.kind === "choice") {
    return (
      <div className="space-y-3">
        {options.map((option, i) => (
          <label
            key={option}
            className="flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl bg-white/5 px-5 py-3.5 text-lg shadow-rim transition hover:bg-white/10 has-checked:bg-glow-400/15 has-checked:shadow-[inset_0_0_0_2px_var(--color-glow-400)] has-focus-visible:outline-2 has-focus-visible:outline-glow-300"
          >
            <input type="radio" name={question.id} value={i} required className="size-5 shrink-0 accent-glow-400" />
            {option}
          </label>
        ))}
      </div>
    );
  }

  if (question.kind === "fill") {
    return (
      <input
        name={question.id}
        aria-label="Tu respuesta"
        placeholder="Escribe aquí"
        required
        maxLength={200}
        autoComplete="off"
        className={`${fieldClass} placeholder:text-night-200/60`}
      />
    );
  }

  return (
    <div className="space-y-4">
      {left.map((item, i) => (
        <label key={item} className="grid items-center gap-2 text-lg sm:grid-cols-2 sm:gap-4">
          <span>{item}</span>
          <select name={`${question.id}-${i}`} required defaultValue="" className={fieldClass}>
            <option value="" disabled>
              Elige su pareja
            </option>
            {right.map((pair, j) => (
              <option key={pair} value={j}>
                {pair}
              </option>
            ))}
          </select>
        </label>
      ))}
    </div>
  );
}
