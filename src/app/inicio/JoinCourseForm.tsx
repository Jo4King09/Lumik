"use client";

import { useFormAction } from "@/components/useFormAction";
import { joinCourse } from "@/app/cursos/actions";

export function JoinCourseForm() {
  const { state, pending, formRef, onSubmit } = useFormAction(joinCourse, { reset: false });

  return (
    <form ref={formRef} onSubmit={onSubmit} className="rounded-[28px] bg-white/5 p-6 shadow-rim md:p-7">
      <label htmlFor="join-code" className="block font-display text-xl font-extrabold">
        Únete a un curso
      </label>
      <p className="mt-1 text-sm text-night-200">Escribe el código de 6 letras que te dio tu profesor.</p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          id="join-code"
          name="code"
          required
          maxLength={8}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="ABC123"
          className="min-w-0 flex-1 rounded-2xl bg-night-950/60 px-5 py-3.5 font-display text-2xl font-extrabold tracking-[0.2em] text-glow-300 uppercase shadow-rim outline-none placeholder:text-night-500 focus:shadow-[inset_0_0_0_2px_var(--color-glow-400)]"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-glow-400 px-7 py-3.5 font-semibold text-night-950 shadow-halo-sm transition hover:-translate-y-0.5 hover:shadow-halo-lg disabled:translate-y-0 disabled:opacity-70"
        >
          {pending ? "Uniéndote…" : "Unirme"}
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
