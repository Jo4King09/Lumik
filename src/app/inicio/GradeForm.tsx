"use client";

import { useFormAction } from "@/components/useFormAction";
import { GRADES } from "@/lib/subjects";
import { saveGrade } from "./actions";

export function GradeForm({ grade }: { grade: number | null }) {
  const { state, pending, formRef, onSubmit } = useFormAction(saveGrade, { reset: false });

  return (
    <form ref={formRef} onSubmit={onSubmit} className="mt-4 max-w-md">
      <div className="flex flex-col gap-3 sm:flex-row">
        <select
          name="grade"
          aria-label="Tu nivel"
          required
          defaultValue={grade ?? ""}
          className="min-w-0 flex-1 rounded-2xl bg-night-950 px-4 py-3.5 text-lg text-white shadow-rim outline-none focus:shadow-[inset_0_0_0_2px_var(--color-glow-400)]"
        >
          <option value="" disabled>
            Elige tu nivel
          </option>
          {GRADES.map((name, i) => (
            <option key={name} value={i + 1}>
              {name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-white/10 px-7 py-3.5 font-semibold text-white shadow-rim transition hover:bg-white/20 disabled:opacity-70"
        >
          {pending ? "Guardando…" : "Guardar"}
        </button>
      </div>
      {state.error && (
        <p role="alert" className="mt-3 rounded-2xl bg-oops-500/15 px-4 py-3 text-sm font-medium text-[#ffb3ab]">
          {state.error}
        </p>
      )}
    </form>
  );
}
