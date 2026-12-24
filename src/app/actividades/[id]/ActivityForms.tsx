"use client";

import { FormError } from "@/components/FormError";
import { FormField } from "@/components/FormField";
import { useFormAction } from "@/components/useFormAction";
import { dueToUtc } from "@/lib/units";
import { changeDue, setPublished } from "../actions";

export function PublishForm({ activityId, publish, disabled }: { activityId: string; publish: boolean; disabled?: boolean }) {
  const { state, pending, formRef, onSubmit } = useFormAction(setPublished);
  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-3">
      <input type="hidden" name="id" value={activityId} />
      <input type="hidden" name="publish" value={String(publish)} />
      <p className="text-night-700">
        {publish
          ? "Cuando publiques, tus alumnos podrán responder hasta que venza el plazo."
          : "Nadie ha respondido todavía. Si quieres cambiar las preguntas, vuelve a borrador."}
      </p>
      <FormError message={state.error} />
      <button
        type="submit"
        disabled={pending || disabled}
        className={`rounded-full px-7 py-4 font-semibold transition disabled:opacity-50 ${publish ? "bg-night-900 text-white" : "bg-night-100 text-night-900 hover:bg-night-200"}`}
      >
        {pending ? "Guardando…" : publish ? "Publicar actividad" : "Volver a borrador"}
      </button>
    </form>
  );
}

export function ChangeDueForm({ activityId }: { activityId: string }) {
  const { state, pending, formRef, onSubmit } = useFormAction(changeDue, { prepare: dueToUtc });
  return (
    <details>
      <summary className="cursor-pointer font-semibold text-night-700">Cambiar plazo</summary>
      <form ref={formRef} onSubmit={onSubmit} className="mt-3 max-w-sm space-y-3">
        <input type="hidden" name="id" value={activityId} />
        <FormField label="Nuevo plazo" name="due_local" type="datetime-local" required />
        <FormError message={state.error} />
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-night-100 px-6 py-3 font-semibold transition hover:bg-night-200 disabled:opacity-70"
        >
          {pending ? "Guardando…" : "Guardar plazo"}
        </button>
        {state.ok && !pending && <p role="status" className="text-sm font-semibold text-ok-700">Plazo guardado</p>}
      </form>
    </details>
  );
}
