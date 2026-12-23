"use client";

import Link from "next/link";
import { useState } from "react";
import { FormError } from "@/components/FormError";
import { useFormAction } from "@/components/useFormAction";
import { DIFFICULTIES } from "@/lib/questions";
import { GRADES } from "@/lib/subjects";
import { createWithAi } from "./actions";

type Skill = { id: string; name: string; area: string; first: number; last: number };

const selectClass =
  "w-full rounded-2xl bg-paper px-4 py-3.5 text-base shadow-[inset_0_0_0_1.5px_var(--color-night-100)] outline-none focus:shadow-[inset_0_0_0_2px_var(--color-night-500)]";
const labelClass = "mb-1.5 block text-sm font-medium text-night-700";

export function CreateForm({ skills }: { skills: Skill[] }) {
  const { state, pending, formRef, onSubmit } = useFormAction(createWithAi, { reset: false });
  const [grade, setGrade] = useState(4);
  const available = skills.filter((s) => s.first <= grade && grade <= s.last);
  const areas = [...new Set(available.map((s) => s.area))];

  return (
    <form ref={formRef} onSubmit={onSubmit} className="max-w-xl space-y-6">
      <label className="block">
        <span className={labelClass}>Nivel</span>
        <select name="grade" value={grade} onChange={(e) => setGrade(Number(e.target.value))} className={selectClass}>
          {GRADES.map((name, i) => (
            <option key={name} value={i + 1}>
              {name}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className={labelClass}>Habilidad</span>
        <select name="skill" required className={selectClass}>
          {areas.map((area) => (
            <optgroup key={area} label={area}>
              {available
                .filter((s) => s.area === area)
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </label>

      <label className="block">
        <span className={labelClass}>Dificultad</span>
        <select name="difficulty" defaultValue={1} className={selectClass}>
          {DIFFICULTIES.map((name, i) => (
            <option key={name} value={i + 1}>
              {name}
            </option>
          ))}
        </select>
      </label>

      <FormError message={state.error} />
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-night-900 px-7 py-4 font-semibold text-white transition hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-70"
      >
        {pending ? "Creando…" : "Crear 5 preguntas"}
      </button>
      <div role="status" className="text-night-700">
        {pending && <p>La IA está escribiendo y comprobando. Puede tardar uno o dos minutos.</p>}
        {state.ok && !pending && (
          <p>
            {state.saved === 1 ? "Se guardó 1 pregunta" : `Se guardaron ${state.saved} preguntas`}
            {state.discarded ? ` y se descartaron ${state.discarded}` : ""}.{" "}
            <Link href="/revisar" className="font-semibold underline underline-offset-4">
              Ver preguntas
            </Link>
          </p>
        )}
      </div>
    </form>
  );
}
