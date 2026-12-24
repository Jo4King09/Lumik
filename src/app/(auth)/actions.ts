"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { text } from "@/lib/actions";
import { parseGrade } from "@/lib/subjects";
import { createClient } from "@/lib/supabase/server";

export type AuthState = {
  error?: string;
  checkEmail?: string;
};

const ERRORS: Record<string, string> = {
  invalid_credentials: "El correo o la contraseña no son correctos.",
  email_not_confirmed: "Primero confirma tu correo. Revisa tu bandeja de entrada.",
  user_already_exists: "Ya existe una cuenta con ese correo. Prueba ingresar.",
  email_exists: "Ya existe una cuenta con ese correo. Prueba ingresar.",
  weak_password: "La contraseña es muy débil. Usa al menos 8 caracteres.",
  over_email_send_rate_limit: "Se enviaron muchos correos. Espera unos minutos e intenta de nuevo.",
  over_request_rate_limit: "Demasiados intentos. Espera unos minutos e intenta de nuevo.",
};

function message(code?: string) {
  return (code && ERRORS[code]) ?? "Algo salió mal. Intenta de nuevo.";
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const fullName = text(formData, "full_name");
  const email = text(formData, "email");
  const password = text(formData, "password");
  const role = text(formData, "role");

  if (!fullName) return { error: "Escribe tu nombre." };
  if (fullName.length > 80) return { error: "El nombre es muy largo." };
  if (!email.includes("@")) return { error: "Escribe un correo válido." };
  if (password.length < 8) return { error: "La contraseña debe tener al menos 8 caracteres." };
  if (role !== "teacher" && role !== "student") return { error: "Elige si eres alumno o profesor." };

  const grade = role === "student" ? parseGrade(text(formData, "grade")) : null;
  if (role === "student" && !grade) return { error: "Elige en qué nivel estás." };

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, role, ...(grade && { grade }) },
      emailRedirectTo: `${proto}://${host}/auth/callback`,
    },
  });

  if (error) return { error: message(error.code) };
  if (!data.session) return { checkEmail: email };

  redirect("/inicio");
}

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = text(formData, "email");
  const password = text(formData, "password");
  if (!email || !password) return { error: "Escribe tu correo y tu contraseña." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: message(error.code) };

  redirect("/inicio");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
