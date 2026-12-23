import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { TeacherShell } from "@/components/TeacherShell";
import { requireReviewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { CreateForm } from "./CreateForm";

export const metadata: Metadata = { title: "Crear preguntas con IA · Lumik" };

// La IA escribe y después comprueba: son dos consultas largas.
export const maxDuration = 220;

export default function CreateWithAiPage() {
  return (
    <TeacherShell>
      <Link href="/revisar" className="text-sm font-semibold text-night-500 hover:text-night-900">
        ← Revisar preguntas
      </Link>
      <h1 className="mt-6 text-4xl font-extrabold md:text-5xl">Crear preguntas con IA</h1>
      <p className="mt-2 mb-8 max-w-2xl text-night-700">
        La IA escribe 5 preguntas, las resuelve otra vez por separado y descarta las que no coinciden. Las que quedan
        se guardan como borrador para que veas qué tan buenas son.
      </p>
      <Suspense fallback={<p className="text-night-500">Cargando…</p>}>
        <Form />
      </Suspense>
    </TeacherShell>
  );
}

async function Form() {
  await requireReviewer();
  const supabase = await createClient();
  const { data } = await supabase
    .from("skills")
    .select("id, name, first_grade, last_grade, learning_areas (name)")
    .order("area_code")
    .order("position");
  const skills = (data ?? []).map((s) => ({
    id: s.id,
    name: s.name,
    area: s.learning_areas?.name ?? "",
    first: s.first_grade,
    last: s.last_grade,
  }));
  return <CreateForm skills={skills} />;
}
