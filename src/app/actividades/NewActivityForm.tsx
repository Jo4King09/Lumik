"use client";

import { FormError } from "@/components/FormError";
import { FormField } from "@/components/FormField";
import { useFormAction } from "@/components/useFormAction";
import { dueToUtc } from "@/lib/units";
import { fieldClass, labelClass } from "./styles";
import { createActivity } from "./actions";

/** Con una sola unidad no pregunta en cuál va. */
export function NewActivityForm({ units }: { units: { id: string; title: string }[] }) {
  const { state, pending, formRef, onSubmit } = useFormAction(createActivity, { prepare: dueToUtc, reset: false });

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      className="space-y-4 rounded-[28px] bg-cream p-6 shadow-[0_0_0_1px_var(--color-night-100)] md:p-7"
    >
      <h3 className="text-xl font-extrabold">Crear actividad</h3>
      <FormField label="Título" name="title" placeholder="Ej.: Comprensión de lectura" maxLength={120} required />
      {units.length === 1 ? (
        <input type="hidden" name="unit_id" value={units[0].id} />
      ) : (
        <label className="block">
          <span className={labelClass}>Unidad</span>
          <select name="unit_id" className={fieldClass}>
            {units.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.title}
              </option>
            ))}
          </select>
        </label>
      )}
      <FormField label="Plazo para responder" name="due_local" type="datetime-local" required />
      <FormError message={state.error} />
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-night-900 px-7 py-3.5 font-semibold text-white transition hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-70"
      >
        {pending ? "Creando…" : "Crear y agregar preguntas"}
      </button>
    </form>
  );
}
