"use client";

import { useFormAction } from "@/components/useFormAction";
import { submitAssignment } from "../actions";

export function SubmitAssignmentForm({ assignmentId, unitId, previous }: { assignmentId: string; unitId: string; previous?: string }) {
  const { state, pending, formRef, onSubmit } = useFormAction(submitAssignment, { reset: false });

  return (
    <form ref={formRef} onSubmit={onSubmit} className="mt-5 space-y-3">
      <input type="hidden" name="assignment_id" value={assignmentId} />
      <input type="hidden" name="unit_id" value={unitId} />
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-night-200">{previous ? "Tu entrega (puedes cambiarla hasta la fecha)" : "Tu respuesta"}</span>
        <textarea
          name="body"
          rows={5}
          maxLength={5000}
          required
          defaultValue={previous}
          placeholder="Escribe aquí tu respuesta."
          className="w-full rounded-2xl bg-night-950/60 px-4 py-3.5 text-base text-white shadow-rim outline-none placeholder:text-night-500 focus:shadow-[inset_0_0_0_2px_var(--color-glow-400)]"
        />
      </label>
      {state.error && (
        <p role="alert" className="rounded-2xl bg-oops-500/15 px-4 py-3 text-sm font-medium text-[#ffb3ab]">
          {state.error}
        </p>
      )}
      {state.ok && !pending && <p role="status" className="text-sm font-semibold text-glow-300">¡Entregada! Tu profesor ya la puede ver.</p>}
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-glow-400 px-7 py-3.5 font-semibold text-night-950 shadow-halo-sm transition hover:-translate-y-0.5 hover:shadow-halo-lg disabled:translate-y-0 disabled:opacity-70"
      >
        {pending ? "Entregando…" : previous ? "Actualizar entrega" : "Entregar"}
      </button>
    </form>
  );
}
