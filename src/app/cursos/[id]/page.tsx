import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CopyCode } from "@/components/CopyCode";
import { Star } from "@/components/Star";
import { TeacherShell } from "@/components/TeacherShell";
import { createClient } from "@/lib/supabase/server";
import { SUBJECT_COLORS, isSubjectColor } from "@/lib/subjects";
import { getCurrentProfile } from "@/lib/auth";
import { ActivityList } from "@/app/actividades/ActivityList";
import { NewActivityForm } from "@/app/actividades/NewActivityForm";
import { moveUnit } from "../actions";
import { NewUnitForm } from "./NewUnitForm";
import { StudentCourse } from "./StudentCourse";

export const metadata: Metadata = { title: "Curso · Lumik" };

export default function CoursePage({ params }: PageProps<"/cursos/[id]">) {
  return (
    <Suspense fallback={<Loading />}>
      <CourseByRole params={params} />
    </Suspense>
  );
}

async function CourseByRole({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await getCurrentProfile();
  if (profile.role === "student") return <StudentCourse id={id} />;
  return (
    <TeacherShell>
      <CourseDetail id={id} />
    </TeacherShell>
  );
}

async function CourseDetail({ id }: { id: string }) {

  const supabase = await createClient();
  const { data: course } = await supabase
    .from("courses")
    .select(
      "id, name, grade, join_code, subjects (id, name, color), units (id, title, position, contents (count), assignments (count), activities (id, title, due_at, published_at, activity_attempts (count))), enrollments (created_at, profiles (full_name))",
    )
    .eq("id", id)
    .order("position", { referencedTable: "units" })
    .maybeSingle();
  if (!course || !course.subjects) notFound();

  const subject = course.subjects;
  const color = SUBJECT_COLORS[isSubjectColor(subject.color) ? subject.color : "blue"];
  const units = course.units ?? [];
  const activities = units
    .flatMap((unit) => unit.activities ?? [])
    .sort((a, b) => b.due_at.localeCompare(a.due_at));
  const students = (course.enrollments ?? [])
    .map((e) => e.profiles?.full_name ?? "")
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b, "es"));

  return (
    <>
      <Link href={`/materias/${subject.id}`} className="text-sm font-semibold text-night-500 hover:text-night-900">
        ← {subject.name}
      </Link>

      <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="flex items-start gap-4">
          <span className={`mt-1 size-12 shrink-0 rounded-2xl ${color.bg}`} aria-hidden="true" />
          <div>
            <p className="text-sm text-night-500">{course.grade}</p>
            <h1 className="text-4xl font-extrabold md:text-5xl">{course.name}</h1>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-2xl bg-night-900 px-5 py-3.5 text-white">
          <div>
            <p className="text-xs tracking-[0.14em] text-night-200 uppercase">Código para unirse</p>
            <p className="font-display text-2xl font-extrabold tracking-[0.18em] text-glow-300">{course.join_code}</p>
          </div>
          <CopyCode code={course.join_code} />
        </div>
      </div>

      <h2 className="mt-12 text-2xl font-extrabold">Unidades</h2>
      <p className="mt-1 mb-6 text-night-700">
        Cada unidad es una constelación: junta ahí el contenido, las tareas y las actividades.
      </p>

      {units.length === 0 ? (
        <p className="mb-8 rounded-[24px] bg-night-100/60 px-6 py-5 text-night-700">
          Todavía no hay unidades. Crea la primera, por ejemplo &quot;Fracciones&quot;.
        </p>
      ) : (
        <ol className="relative mb-10 space-y-4 before:absolute before:top-6 before:bottom-6 before:left-[23px] before:w-px before:border-l-2 before:border-dashed before:border-night-200">
          {units.map((unit, index) => {
            const contents = unit.contents?.[0]?.count ?? 0;
            const tasks = unit.assignments?.[0]?.count ?? 0;
            const activities = unit.activities?.length ?? 0;
            return (
              <li key={unit.id} className="relative flex items-center gap-4">
                <span className="relative z-10 grid size-12 shrink-0 place-items-center rounded-full bg-night-900 text-glow-400 shadow-[0_0_0_5px_var(--color-paper)]">
                  <Star className="size-5" />
                </span>
                <div className="flex min-w-0 flex-1 items-center gap-3 rounded-[22px] bg-paper p-2 pl-5 shadow-[0_0_0_1px_var(--color-night-100),0_12px_30px_-20px_rgb(27_31_75/0.3)]">
                  <Link href={`/unidades/${unit.id}`} className="min-w-0 flex-1 py-2 hover:text-night-700">
                    <p className="text-xs font-semibold tracking-[0.12em] text-night-500 uppercase">Unidad {index + 1}</p>
                    <p className="truncate font-display text-xl font-extrabold">{unit.title}</p>
                    <p className="text-sm text-night-500">
                      {contents} {contents === 1 ? "contenido" : "contenidos"} · {tasks} {tasks === 1 ? "tarea" : "tareas"} · {activities}{" "}
                      {activities === 1 ? "actividad" : "actividades"}
                    </p>
                  </Link>
                  <div className="flex shrink-0 flex-col gap-1">
                    <MoveButton unitId={unit.id} direction="up" disabled={index === 0} />
                    <MoveButton unitId={unit.id} direction="down" disabled={index === units.length - 1} />
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      <NewUnitForm courseId={course.id} />

      {units.length > 0 && (
        <section aria-labelledby="actividades" className="mt-14">
          <h2 id="actividades" className="text-2xl font-extrabold">Actividades</h2>
          <p className="mt-1 mb-6 text-night-700">
            Preguntas con un plazo. Las creas con IA, las revisas y tus alumnos las responden aquí mismo.
          </p>
          <ActivityList activities={activities} />
          <NewActivityForm units={units} />
        </section>
      )}

      <h2 className="mt-14 text-2xl font-extrabold">Alumnos ({students.length})</h2>
      {students.length === 0 ? (
        <p className="mt-3 text-night-700">
          Aún no se une nadie. Comparte el código <strong className="font-display tracking-[0.12em]">{course.join_code}</strong> con tus alumnos.
        </p>
      ) : (
        <ul className="mt-4 grid gap-2 sm:grid-cols-2 md:grid-cols-3">
          {students.map((name, index) => (
            <li key={`${name}-${index}`} className="rounded-2xl bg-night-100/60 px-4 py-3 font-medium">
              {name}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function MoveButton({ unitId, direction, disabled }: { unitId: string; direction: "up" | "down"; disabled: boolean }) {
  return (
    <form action={moveUnit}>
      <input type="hidden" name="unit_id" value={unitId} />
      <input type="hidden" name="direction" value={direction} />
      <button
        type="submit"
        disabled={disabled}
        aria-label={direction === "up" ? "Subir unidad" : "Bajar unidad"}
        className="grid size-9 place-items-center rounded-full text-night-500 transition hover:bg-night-100 hover:text-night-900 disabled:invisible"
      >
        {direction === "up" ? "↑" : "↓"}
      </button>
    </form>
  );
}

function Loading() {
  return <main className="flex flex-1 items-center justify-center text-night-500">Cargando curso…</main>;
}
