"use client";

import { useFormAction } from "@/components/useFormAction";
import { useState } from "react";
import { FormError } from "@/components/FormError";
import { FormField } from "@/components/FormField";
import { FileInput } from "@/components/FileInput";
import { IMAGE_TYPES, PDF_TYPES } from "@/lib/files";
import { uploadFile } from "@/lib/uploadFile";
import { CONTENT_KINDS, type ContentKind } from "@/lib/units";
import { createContent } from "../actions";

const textareaClass =
  "w-full rounded-2xl bg-paper px-4 py-3.5 text-base text-night-900 shadow-[inset_0_0_0_1.5px_var(--color-night-100)] outline-none transition placeholder:text-night-500/60 focus:shadow-[inset_0_0_0_2px_var(--color-night-500)]";

export function NewContentForm({ unitId }: { unitId: string }) {
  const { state, pending, formRef, onSubmit } = useFormAction(createContent, { prepare: uploadFile });
  const [kind, setKind] = useState<ContentKind>("text");

  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-4 rounded-[28px] bg-cream p-6 shadow-[0_0_0_1px_var(--color-night-100)] md:p-7">
      <h3 className="text-xl font-extrabold">Subir contenido</h3>
      <input type="hidden" name="unit_id" value={unitId} />
      <input type="hidden" name="kind" value={kind} />

      <div role="radiogroup" aria-label="Tipo de contenido" className="flex flex-wrap gap-2">
        {(Object.keys(CONTENT_KINDS) as ContentKind[]).map((option) => (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={kind === option}
            onClick={() => setKind(option)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              kind === option ? "bg-night-900 text-white" : "bg-night-100 text-night-700 hover:bg-night-200"
            }`}
          >
            {CONTENT_KINDS[option]}
          </button>
        ))}
      </div>

      <FormField label="Título" name="title" placeholder="Ej.: ¿Qué es una fracción?" maxLength={120} required />

      {kind === "text" ? (
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-night-700">Texto</span>
          <textarea name="body" rows={6} maxLength={5000} required className={textareaClass} placeholder="Escribe la explicación para tus alumnos." />
        </label>
      ) : (
        <>
          {kind === "pdf" || kind === "image" ? (
            <FileInput
              key={kind}
              label={kind === "pdf" ? "Archivo PDF" : "Imagen"}
              accept={kind === "pdf" ? PDF_TYPES : IMAGE_TYPES}
              hint={kind === "pdf" ? "Máximo 50 MB. Si el libro pesa más, sube solo los capítulos que vas a usar." : "JPG, PNG o WebP, máximo 50 MB."}
              required
            />
          ) : (
          <FormField
            label={kind === "video" ? "Enlace del video de YouTube" : "Enlace"}
            name="url"
            type="url"
            inputMode="url"
            placeholder={kind === "video" ? "https://youtu.be/…" : "https://…"}
            maxLength={500}
            required
          />
          )}
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-night-700">Nota para tus alumnos (opcional)</span>
            <textarea name="body" rows={2} maxLength={5000} className={textareaClass} placeholder="Ej.: Mírenlo antes de la clase del jueves." />
          </label>
        </>
      )}

      <FormError message={state.error} />
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-night-900 px-7 py-3.5 font-semibold text-white transition hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-70"
      >
        {pending ? "Guardando…" : "Guardar contenido"}
      </button>
    </form>
  );
}
