import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { TeacherShell } from "@/components/TeacherShell";
import { getCurrentProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getLearningAreas } from "@/lib/learningAreas";
import { SUBJECT_COLORS, isSubjectColor } from "@/lib/subjects";
import { CopyCode } from "@/components/CopyCode";
import { NewCourseForm } from "./NewCourseForm";
import { SubjectAreaForm } from "./SubjectAreaForm";

export const metadata: Metadata = { title: "Materia · Lumik" };

export default function SubjectPage({ params }: PageProps<"/materias/[id]">) {
  return (
    <TeacherShell>
      <Link href="/inicio" className="text-sm font-semibold text-night-500 hover:text-night-900">
        ← Mis materias
      </Link>
      <Suspense fallback={<p className="mt-6 text-night-500">Cargando materia…</p>}>
        <SubjectDetail params={params} />
      </Suspense>
    </TeacherShell>
  );
}

async function SubjectDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await getCurrentProfile();
  if (profile.role !== "teacher") redirect("/inicio");

  const supabase = await createClient();
  const { data: subject } = await supabase
    .from("subjects")
    .select("id, name, description, color, courses (id, name, grade, join_code, created_at)")
    .eq("id", id)
    .order("created_at", { referencedTable: "courses" })
    .maybeSingle();
  if (!subject) notFound();

  const color = SUBJECT_COLORS[isSubjectColor(subject.color) ? subject.color : "blue"];
  const courses = subject.courses ?? [];

  return (
    <>
      <div className="mt-6 flex items-start gap-4">
        <span className={`mt-1 size-12 shrink-0 rounded-2xl ${color.bg}`} aria-hidden="true" />
        <div>
          <h1 className="text-4xl font-extrabold md:text-5xl">{subject.name}</h1>
          {subject.description && <p className="mt-2 max-w-2xl text-night-700">{subject.description}</p>}
        </div>
      </div>

      <Suspense fallback={null}>
        <SubjectArea subjectId={subject.id} />
      </Suspense>

      <h2 className="mt-12 mb-4 text-2xl font-extrabold">Cursos</h2>
      {courses.length === 0 ? (
        <p className="mb-6 text-night-700">
          Todavía no hay cursos. Crea uno y comparte su código con tus alumnos para que se unan.
        </p>
      ) : (
        <ul className="mb-8 grid gap-4 md:grid-cols-2">
          {courses.map((course) => (
            <li key={course.id} className="rounded-[24px] bg-paper p-6 shadow-[0_0_0_1px_var(--color-night-100),0_12px_30px_-18px_rgb(27_31_75/0.25)]">
              <p className="text-sm text-night-500">{course.grade}</p>
              <h3 className="mt-1 text-2xl font-extrabold">{course.name}</h3>
              <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl bg-night-900 px-5 py-4 text-white">
                <div>
                  <p className="text-xs tracking-[0.14em] text-night-200 uppercase">Código para unirse</p>
                  <p className="mt-1 font-display text-3xl font-extrabold tracking-[0.18em] text-glow-300">{course.join_code}</p>
                </div>
                <CopyCode code={course.join_code} />
              </div>
              <Link
                href={`/cursos/${course.id}`}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-night-100 px-5 py-2.5 text-sm font-semibold text-night-900 transition hover:bg-night-200"
              >
                Unidades y tareas →
              </Link>
            </li>
          ))}
        </ul>
      )}

      <NewCourseForm subjectId={subject.id} />
    </>
  );
}

/** La asignatura del currículum a la que corresponde la materia. */
async function SubjectArea({ subjectId }: { subjectId: string }) {
  const supabase = await createClient();
  const [areas, { data }] = await Promise.all([
    getLearningAreas(),
    supabase.from("subjects").select("area_code").eq("id", subjectId).maybeSingle(),
  ]);
  if (!data || areas.length === 0) return null;
  return <SubjectAreaForm subjectId={subjectId} areas={areas} areaCode={data.area_code} />;
}
