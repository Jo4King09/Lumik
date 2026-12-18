import "server-only";
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/auth";

export type FormState = { error?: string; ok?: boolean };

/** Lee un campo de texto de un formulario, sin espacios a los lados. */
export function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

/** Devuelve el perfil si es profesor; si no, lo manda a su inicio. */
export async function requireTeacher() {
  const profile = await getCurrentProfile();
  if (profile.role !== "teacher") redirect("/inicio");
  return profile;
}

/** Devuelve el perfil si es alumno; si no, lo manda a su inicio. */
export async function requireStudent() {
  const profile = await getCurrentProfile();
  if (profile.role !== "student") redirect("/inicio");
  return profile;
}
