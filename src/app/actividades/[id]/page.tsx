import type { Metadata } from "next";
import { Suspense } from "react";
import { TeacherShell } from "@/components/TeacherShell";
import { getCurrentProfile } from "@/lib/auth";
import { StudentActivity } from "./StudentActivity";
import { TeacherActivity } from "./TeacherActivity";

export const metadata: Metadata = { title: "Actividad · Lumik" };

// La IA escribe y después comprueba: son dos consultas largas.
export const maxDuration = 220;

export default function ActivityPage({ params }: PageProps<"/actividades/[id]">) {
  return (
    <Suspense fallback={<main className="flex flex-1 items-center justify-center text-night-500">Cargando actividad…</main>}>
      <ActivityByRole params={params} />
    </Suspense>
  );
}

async function ActivityByRole({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await getCurrentProfile();
  if (profile.role === "student") return <StudentActivity id={id} />;
  return (
    <TeacherShell>
      <TeacherActivity id={id} />
    </TeacherShell>
  );
}
