"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signIn, type AuthState } from "../actions";
import { FormError } from "@/components/FormError";
import { FormField } from "@/components/FormField";
import { SubmitButton } from "@/components/SubmitButton";

export function SignInForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(signIn, {});

  return (
    <form action={action} className="space-y-5">
      <div>
        <h1 className="text-3xl font-extrabold">Hola de nuevo</h1>
        <p className="mt-2 text-night-700">Tu cielo te está esperando.</p>
      </div>

      <FormField label="Correo" name="email" type="email" autoComplete="email" required />
      <FormField label="Contraseña" name="password" type="password" autoComplete="current-password" required />

      <FormError message={state.error} />
      <SubmitButton pending={pending} pendingText="Ingresando…">
        Ingresar
      </SubmitButton>

      <p className="text-center text-sm text-night-700">
        ¿No tienes cuenta?{" "}
        <Link href="/registro" className="font-semibold text-night-900 underline underline-offset-4">
          Crea una
        </Link>
      </p>
    </form>
  );
}
