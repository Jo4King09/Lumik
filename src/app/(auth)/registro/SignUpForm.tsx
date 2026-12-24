"use client";

import { useFormAction } from "@/components/useFormAction";
import { useState } from "react";
import Link from "next/link";
import { signUp } from "../actions";
import { FormError } from "@/components/FormError";
import { FormField } from "@/components/FormField";
import { GRADES } from "@/lib/subjects";
import { SubmitButton } from "@/components/SubmitButton";

const ROLES = [
  { value: "student", title: "Soy alumno", text: "Quiero aprender y jugar" },
  { value: "teacher", title: "Soy profesor", text: "Quiero crear mis cursos" },
] as const;

export function SignUpForm() {
  const { state, pending, formRef, onSubmit } = useFormAction(signUp);
  const [role, setRole] = useState("student");

  if (state.checkEmail) {
    return (
      <div className="text-center">
        <h1 className="mb-3 text-3xl font-extrabold">Revisa tu correo</h1>
        <p className="leading-relaxed text-night-700">
          Te enviamos un enlace a <strong>{state.checkEmail}</strong>. Ábrelo para encender tu cuenta.
        </p>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-5">
      <div>
        <h1 className="text-3xl font-extrabold">Crea tu cuenta</h1>
        <p className="mt-2 text-night-700">Tu primera estrella te espera.</p>
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-night-700">¿Quién eres?</legend>
        <div className="grid grid-cols-2 gap-3">
          {ROLES.map((option) => (
            <label key={option.value} className="cursor-pointer">
              <input
                type="radio"
                name="role"
                value={option.value}
                checked={role === option.value}
                onChange={() => setRole(option.value)}
                className="peer sr-only"
              />
              <span className="block h-full rounded-2xl bg-paper p-4 shadow-[inset_0_0_0_1.5px_var(--color-night-100)] transition peer-checked:bg-glow-400/15 peer-checked:shadow-[inset_0_0_0_2px_var(--color-glow-400),0_0_24px_rgb(255_201_60/0.3)] peer-focus-visible:ring-2 peer-focus-visible:ring-night-500">
                <span className="block font-display text-lg font-extrabold">{option.title}</span>
                <span className="mt-1 block text-sm text-night-700">{option.text}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {role === "student" && (
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-night-700">¿En qué nivel estás?</span>
          <select
            name="grade"
            required
            defaultValue=""
            className="w-full rounded-2xl bg-paper px-4 py-3.5 text-base text-night-900 shadow-[inset_0_0_0_1.5px_var(--color-night-100)] outline-none focus:shadow-[inset_0_0_0_2px_var(--color-night-500)]"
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
        </label>
      )}

      <FormField label="Tu nombre" name="full_name" autoComplete="name" required maxLength={80} />
      <FormField label="Correo" name="email" type="email" autoComplete="email" required />
      <FormField
        label="Contraseña"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        placeholder="Al menos 8 caracteres"
        required
      />

      <FormError message={state.error} />
      <SubmitButton pending={pending} pendingText="Creando cuenta…">
        Crear cuenta
      </SubmitButton>

      <p className="text-center text-sm text-night-700">
        ¿Ya tienes cuenta?{" "}
        <Link href="/ingresar" className="font-semibold text-night-900 underline underline-offset-4">
          Ingresa
        </Link>
      </p>
    </form>
  );
}
