"use client";

import { FormError } from "@/components/FormError";
import { useFormAction } from "@/components/useFormAction";
import { gradeSubmission } from "../actions";

type GradeFormProps = { submissionId: string; assignmentId: string; grade: string; feedback: string };

export function GradeForm({ submissionId, assignmentId, grade, feedback }: GradeFormProps) {
  const { state, pending, formRef, onSubmit } = useFormAction(gradeSubmission, { reset: false });
  const inputClass =
    "w-full rounded-2xl bg-paper px-4 py-3 text-base text-night-900 shadow-[inset_0_0_0_1.5px_var(--color-night-100)] outline-none placeholder:text-night-500/60 focus:shadow-[inset_0_0_0_2px_var(--color-night-500)]";

  return (
    <form ref={formRef} onSubmit={onSubmit} className="mt-4 space-y-3">
      <input type="hidden" name="id" value={submissionId} />
      <input type="hidden" name="assignment_id" value={assignmentId} />
      <div className="grid gap-3 sm:grid-cols-[8rem_minmax(0,1fr)]">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-night-700">Nota</span>
          <input name="grade" inputMode="decimal" required defaultValue={grade} placeholder="6,5" maxLength={3} className={`${inputClass} font-display text-lg font-extrabold`} />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-night-700">Comentario (opcional)</span>
          <input name="feedback" defaultValue={feedback} maxLength={1000} placeholder="¡Muy buen trabajo!" className={inputClass} />
        </label>
      </div>
      <FormError message={state.error} />
      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-night-900 px-6 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-70"
        >
          {pending ? "Guardando…" : grade ? "Cambiar nota" : "Poner nota"}
        </button>
        {state.ok && !pending && <p role="status" className="text-sm font-semibold text-ok-700">Nota guardada</p>}
      </div>
    </form>
  );
}
