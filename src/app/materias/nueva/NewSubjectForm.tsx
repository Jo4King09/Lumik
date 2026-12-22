"use client";

import { useFormAction } from "@/components/useFormAction";
import Link from "next/link";
import { createSubject } from "../actions";
import { FormError } from "@/components/FormError";
import { FormField } from "@/components/FormField";
import { LearningAreaSelect, type LearningArea } from "@/components/LearningAreaSelect";
import { SUBJECT_COLORS } from "@/lib/subjects";

export function NewSubjectForm({ areas }: { areas: LearningArea[] }) {
  const { state, pending, formRef, onSubmit } = useFormAction(createSubject);

  return (
    <form ref={formRef} onSubmit={onSubmit} className="max-w-xl space-y-6">
      <FormField label="Nombre de la materia" name="name" placeholder="Ej.: Matemáticas" maxLength={60} required />

      {areas.length > 0 && <LearningAreaSelect areas={areas} />}

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-night-700">Descripción (opcional)</span>
        <textarea
          name="description"
          maxLength={280}
          rows={3}
          placeholder="Ej.: Números, fracciones y geometría para enseñanza básica."
          className="w-full resize-none rounded-2xl bg-paper px-4 py-3.5 text-base shadow-[inset_0_0_0_1.5px_var(--color-night-100)] outline-none transition placeholder:text-night-500/60 focus:shadow-[inset_0_0_0_2px_var(--color-night-500)]"
        />
      </label>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-night-700">Color</legend>
        <div className="flex flex-wrap gap-3">
          {Object.entries(SUBJECT_COLORS).map(([value, color], i) => (
            <label key={value} className="cursor-pointer" title={color.label}>
              <input type="radio" name="color" value={value} defaultChecked={i === 0} className="peer sr-only" />
              <span
                className={`block size-11 rounded-full ${color.bg} ring-offset-2 transition peer-checked:ring-3 peer-checked:ring-night-900 peer-focus-visible:ring-3 peer-focus-visible:ring-night-500`}
              />
              <span className="sr-only">{color.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <FormError message={state.error} />

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-night-900 px-7 py-4 font-semibold text-white transition hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-70"
        >
          {pending ? "Creando…" : "Crear materia"}
        </button>
        <Link href="/inicio" className="rounded-full bg-night-100 px-7 py-4 font-semibold text-night-700">
          Cancelar
        </Link>
      </div>
    </form>
  );
}
