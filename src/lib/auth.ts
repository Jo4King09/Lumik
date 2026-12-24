import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type Role = "teacher" | "student";
export type Profile = { id: string; fullName: string; role: Role };

/** Devuelve el perfil de quien inició sesión, o lo manda a ingresar. */
export async function getCurrentProfile(): Promise<Profile> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId) redirect("/ingresar");

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, role")
    .eq("id", userId)
    .single();
  if (!profile) redirect("/ingresar");

  return { id: profile.id, fullName: profile.full_name, role: profile.role as Role };
}
