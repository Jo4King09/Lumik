import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { TeacherShell } from "@/components/TeacherShell";
import { getCurrentProfile } from "@/lib/auth";
import { getLearningAreas } from "@/lib/learningAreas";
import { NewSubjectForm } from "./NewSubjectForm";

export const metadata: Metadata = { title: "Nueva materia · Lumik" };

export default function NewSubjectPage() {
  return (
    <TeacherShell>
      <p className="text-[13px] font-semibold tracking-[0.14em] text-night-500 uppercase">Nueva materia</p>
      <h1 className="mt-2 mb-8 text-4xl font-extrabold">¿Qué vas a enseñar?</h1>
      <Suspense fallback={<p className="text-night-500">Cargando…</p>}>
        <TeacherForm />
      </Suspense>
    </TeacherShell>
  );
}

async function TeacherForm() {
  const profile = await getCurrentProfile();
  if (profile.role !== "teacher") redirect("/inicio");
  return <NewSubjectForm areas={await getLearningAreas()} />;
}
