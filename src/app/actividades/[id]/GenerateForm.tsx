"use client";

import { FormError } from "@/components/FormError";
import { useFormAction } from "@/components/useFormAction";
import { DIFFICULTIES } from "@/lib/questions";
import { generateQuestions } from "../actions";
import { fieldClass, labelClass } from "../styles";

type GenerateFormProps = {
  activityId: string;
  topic: string;
  skills: { id: string; name: string }[];
  withPassage: boolean;
};

export function GenerateForm({ activityId, topic, skills, withPassage }: GenerateFormProps) {
  const { state, pending, formRef, onSubmit } = useFormAction(generateQuestions, { reset: false });

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      className="space-y-5 rounded-[28px] bg-cream p-6 shadow-[0_0_0_1px_var(--color-night-100)] md:p-7"
    >
      <div>
        <h2 className="text-2xl font-extrabold">Crear preguntas con IA</h2>
        <p className="mt-1 text-night-700">
          La IA ya sabe la asignatura y el nivel del curso. Escribe las preguntas, las resuelve otra vez y descarta las que no
          coinciden. Léelas antes de publicar: puede equivocarse.
        </p>
      </div>
      <input type="hidden" name="id" value={activityId} />

      <label className="block">
        <span className={labelClass}>Tema o instrucciones</span>
        <textarea
          name="topic"
          rows={2}
          maxLength={300}
          defaultValue={topic}
          placeholder="Ej.: fábulas con animales, idea principal"
          className={fieldClass}
        />
        <span className="mt-1.5 block text-sm text-night-500">No escribas nombres ni datos de tus alumnos.</span>
      </label>

      <div className="grid gap-5 sm:grid-cols-3">
        {skills.length > 0 && (
          <label className="block">
            <span className={labelClass}>Habilidad</span>
            <select name="skill" className={fieldClass}>
              <option value="">Cualquiera</option>
              {skills.map((skill) => (
                <option key={skill.id} value={skill.id}>
                  {skill.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="block">
          <span className={labelClass}>Dificultad</span>
          <select name="difficulty" className={fieldClass}>
            {DIFFICULTIES.map((name, i) => (
              <option key={name} value={i + 1}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className={labelClass}>Preguntas</span>
          <select name="count" defaultValue={5} className={fieldClass}>
            <option value={3}>3</option>
            <option value={5}>5</option>
            <option value={8}>8</option>
          </select>
        </label>
      </div>

      <label className="flex min-h-12 cursor-pointer items-center gap-3">
        <input type="checkbox" name="passage" defaultChecked={withPassage} className="size-5 accent-night-900" />
        Incluir una lectura para responder las preguntas
      </label>

      <FormError message={state.error} />
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-night-900 px-7 py-4 font-semibold text-white transition hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-70"
      >
        {pending ? "Creando…" : "Crear preguntas"}
      </button>
      <div role="status" className="text-night-700">
        {pending && <p>La IA está escribiendo y comprobando. Puede tardar uno o dos minutos.</p>}
        {state.ok && !pending && (
          <p>
            {state.saved === 1 ? "Se agregó 1 pregunta" : `Se agregaron ${state.saved} preguntas`}
            {state.discarded ? ` y se descartaron ${state.discarded}` : ""}. Revísalas abajo.
          </p>
        )}
      </div>
    </form>
  );
}
