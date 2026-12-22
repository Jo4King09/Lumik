"use client";

import { useFormAction } from "@/components/useFormAction";
import { FormError } from "@/components/FormError";
import { LearningAreaSelect, type LearningArea } from "@/components/LearningAreaSelect";
import { updateSubjectArea } from "../actions";

type Props = { subjectId: string; areas: LearningArea[]; areaCode: string | null };

export function SubjectAreaForm({ subjectId, areas, areaCode }: Props) {
  const { state, pending, formRef, onSubmit } = useFormAction(updateSubjectArea, { reset: false });

  return (
    <form ref={formRef} onSubmit={onSubmit} className="mt-8 max-w-xl space-y-3">
      <input type="hidden" name="subject_id" value={subjectId} />
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-1 basis-64">
          <LearningAreaSelect areas={areas} defaultValue={areaCode ?? ""} />
        </div>
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-night-100 px-6 py-3.5 font-semibold text-night-900 transition hover:bg-night-200 disabled:opacity-70"
        >
          {pending ? "Guardando…" : "Guardar"}
        </button>
      </div>
      <p role="status" className="text-sm text-night-700">
        {state.ok && !pending ? "Asignatura guardada." : ""}
      </p>
      <FormError message={state.error} />
    </form>
  );
}
