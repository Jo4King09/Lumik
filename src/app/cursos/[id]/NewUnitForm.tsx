"use client";

import { useFormAction } from "@/components/useFormAction";
import { FormError } from "@/components/FormError";
import { FormField } from "@/components/FormField";
import { createUnit } from "../actions";

export function NewUnitForm({ courseId }: { courseId: string }) {
  const { state, pending, formRef, onSubmit } = useFormAction(createUnit);

  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-4 rounded-[28px] bg-cream p-6 shadow-[0_0_0_1px_var(--color-night-100)] md:p-7">
      <h2 className="text-2xl font-extrabold">Agregar unidad</h2>
      <input type="hidden" name="course_id" value={courseId} />
      <FormField label="Nombre de la unidad" name="title" placeholder="Ej.: Fracciones" maxLength={80} required />
      <FormError message={state.error} />
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-night-900 px-7 py-3.5 font-semibold text-white transition hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-70"
      >
        {pending ? "Creando…" : "Crear unidad"}
      </button>
    </form>
  );
}
