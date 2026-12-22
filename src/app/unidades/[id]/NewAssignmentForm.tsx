"use client";

import { useFormAction } from "@/components/useFormAction";
import { FormError } from "@/components/FormError";
import { FormField } from "@/components/FormField";
import { FileInput } from "@/components/FileInput";
import { IMAGE_TYPES, PDF_TYPES } from "@/lib/files";
import { uploadFile } from "@/lib/uploadFile";
import { createAssignment } from "../actions";

export function NewAssignmentForm({ unitId }: { unitId: string }) {
  const { state, pending, formRef, onSubmit } = useFormAction(createAssignment, { prepare });

  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-4 rounded-[28px] bg-cream p-6 shadow-[0_0_0_1px_var(--color-night-100)] md:p-7">
      <h3 className="text-xl font-extrabold">Crear tarea</h3>
      <input type="hidden" name="unit_id" value={unitId} />
      <FormField label="Título" name="title" placeholder="Ej.: Guía de fracciones" maxLength={120} required />
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-night-700">Instrucciones</span>
        <textarea
          name="instructions"
          rows={4}
          maxLength={5000}
          placeholder="Qué tienen que hacer y cómo lo entregan."
          className="w-full rounded-2xl bg-paper px-4 py-3.5 text-base text-night-900 shadow-[inset_0_0_0_1.5px_var(--color-night-100)] outline-none transition placeholder:text-night-500/60 focus:shadow-[inset_0_0_0_2px_var(--color-night-500)]"
        />
      </label>
      <FormField
        label="Fecha y hora de entrega"
        name="due_local"
        type="datetime-local"
        required
      />
      <FileInput label="Archivo (opcional)" accept={`${PDF_TYPES},${IMAGE_TYPES}`} hint="Un PDF o una imagen, máximo 50 MB." />
      <FormError message={state.error} />
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-night-900 px-7 py-3.5 font-semibold text-white transition hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-70"
      >
        {pending ? "Creando…" : "Crear tarea"}
      </button>
    </form>
  );
}

function prepare(formData: FormData) {
  toUtc(formData);
  return uploadFile(formData);
}

/** La fecha se elige en la hora del navegador y se envía en formato ISO (UTC). */
function toUtc(formData: FormData) {
  const local = formData.get("due_local");
  if (typeof local === "string" && local) formData.set("due_at", new Date(local).toISOString());
}
