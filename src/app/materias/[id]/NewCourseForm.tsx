"use client";

import { useFormAction } from "@/components/useFormAction";
import { createCourse } from "../actions";
import { FormError } from "@/components/FormError";
import { FormField } from "@/components/FormField";
import { GRADES } from "@/lib/subjects";

export function NewCourseForm({ subjectId }: { subjectId: string }) {
  const { state, pending, formRef, onSubmit } = useFormAction(createCourse);

  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-4 rounded-[28px] bg-cream p-6 shadow-[0_0_0_1px_var(--color-night-100)] md:p-7">
      <h2 className="text-2xl font-extrabold">Agregar curso</h2>
      <input type="hidden" name="subject_id" value={subjectId} />
      <div className="grid gap-4 md:grid-cols-2">
        <FormField label="Nombre del curso" name="name" placeholder="Ej.: 7°B 2027" maxLength={60} required />
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-night-700">Nivel</span>
          <select
            name="grade"
            required
            defaultValue=""
            className="w-full rounded-2xl bg-paper px-4 py-3.5 text-base shadow-[inset_0_0_0_1.5px_var(--color-night-100)] outline-none focus:shadow-[inset_0_0_0_2px_var(--color-night-500)]"
          >
            <option value="" disabled>
              Elige un nivel
            </option>
            {GRADES.map((grade) => (
              <option key={grade} value={grade}>
                {grade}
              </option>
            ))}
          </select>
        </label>
      </div>
      <FormError message={state.error} />
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-night-900 px-7 py-3.5 font-semibold text-white transition hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-70"
      >
        {pending ? "Creando…" : "Crear curso"}
      </button>
    </form>
  );
}
