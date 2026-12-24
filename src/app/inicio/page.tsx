import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Star } from "@/components/Star";
import { TeacherShell } from "@/components/TeacherShell";
import { getCurrentProfile, type Profile } from "@/lib/auth";
import { GRADES, subjectColor } from "@/lib/subjects";
import { formatDue } from "@/lib/units";
import { StudentShell } from "@/components/StudentShell";
import { GradeForm } from "./GradeForm";
import { JoinCourseForm } from "./JoinCourseForm";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Inicio · Lumik" };

export default function HomePage() {
  return (
    <Suspense fallback={<Loading />}>
      <Home />
    </Suspense>
  );
}

async function Home() {
  const profile = await getCurrentProfile();
  return profile.role === "teacher" ? <TeacherHome profile={profile} /> : <StudentHome profile={profile} />;
}

function firstName(fullName: string) {
  return fullName.split(" ")[0];
}

function Loading() {
  return (
    <main className="flex flex-1 items-center justify-center bg-sky text-night-200">
      <p className="flex items-center gap-3">
        <Star className="size-4 animate-pulse text-glow-400" />
        Encendiendo tu cielo…
      </p>
    </main>
  );
}

async function StudentHome({ profile }: { profile: Profile }) {
  const supabase = await createClient();
  const now = new Date().toISOString();
  const [{ data: enrollments }, { data: tasks }, { data: activities }, { data: level }] = await Promise.all([
    supabase
      .from("enrollments")
      .select("courses (id, name, grade, subjects (name, color))")
      .eq("student_id", profile.id)
      .order("created_at"),
    supabase
      .from("assignments")
      .select("id, title, due_at, units (id, title, courses (name, subjects (name, color))), submissions (id)")
      .gt("due_at", now)
      .order("due_at")
      .limit(20),
    supabase
      .from("activities")
      .select("id, title, due_at, units (title, courses (subjects (name))), activity_attempts (score)")
      .gt("due_at", now)
      .order("due_at")
      .limit(20),
    supabase.from("profiles").select("grade").eq("id", profile.id).maybeSingle(),
  ]);
  const courses = (enrollments ?? []).flatMap((e) => (e.courses ? [e.courses] : []));
  // Si aún no elige su nivel, se le propone el de su curso.
  const courseGrade = GRADES.findIndex((name) => name === courses[0]?.grade) + 1;
  const pending = [
    ...(tasks ?? [])
      .filter((t) => (t.submissions ?? []).length === 0)
      .map((t) => ({ ...t, href: `/unidades/${t.units?.id}#tarea-${t.id}` })),
    ...(activities ?? [])
      .filter((a) => (a.activity_attempts ?? []).length === 0)
      .map((a) => ({ ...a, href: `/actividades/${a.id}` })),
  ]
    .sort((a, b) => a.due_at.localeCompare(b.due_at))
    .slice(0, 5);

  return (
    <StudentShell>
      <div className="flex items-center gap-2">
        <Image src="/lumi.svg" alt="" width={120} height={110} unoptimized className="w-24 md:w-32" />
        <div>
          <h1 className="text-4xl font-extrabold md:text-5xl">¡Hola, {firstName(profile.fullName)}!</h1>
          <p className="mt-2 text-night-200">Este es tu cielo. Aquí vas a encender estrellas.</p>
        </div>
      </div>

      {level && (
        <div className="mt-8">
          {level.grade ? (
            <details>
              <summary className="cursor-pointer text-night-200">
                Tu nivel: <strong className="text-white">{GRADES[level.grade - 1]}</strong>
                <span className="ml-2 underline underline-offset-4">Cambiar</span>
              </summary>
              <GradeForm key={level.grade} grade={level.grade} />
            </details>
          ) : (
            <section aria-labelledby="nivel" className="rounded-[28px] bg-white/5 p-6 shadow-rim md:p-7">
              <h2 id="nivel" className="text-2xl font-extrabold">¿En qué nivel estás?</h2>
              <p className="mt-1 text-night-200">Así te mostraremos la práctica que te corresponde.</p>
              <GradeForm grade={courseGrade || null} />
            </section>
          )}
        </div>
      )}

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section aria-labelledby="mis-cursos">
          <h2 id="mis-cursos" className="mb-4 text-2xl font-extrabold">Mis cursos</h2>
          {courses.length === 0 ? (
            <div className="mb-6 rounded-[28px] bg-white/5 p-8 text-center shadow-rim">
              <div className="mb-5 flex justify-center gap-6 text-night-200/50">
                <Star className="size-7" lit={false} />
                <Star className="size-9 -translate-y-3" lit={false} />
                <Star className="size-7" lit={false} />
              </div>
              <p className="mx-auto max-w-sm leading-relaxed text-night-200">
                Todavía no estás en ningún curso. Únete con el código de tu profesor y tus materias aparecerán aquí.
              </p>
            </div>
          ) : (
            <ul className="mb-6 grid gap-4 sm:grid-cols-2">
              {courses.map((course) => {
                const color = subjectColor(course.subjects?.color);
                return (
                  <li key={course.id}>
                    <Link
                      href={`/cursos/${course.id}`}
                      className="group block rounded-[24px] bg-white/5 p-6 shadow-rim transition hover:-translate-y-1 hover:bg-white/10"
                    >
                      <span className={`mb-5 block h-1.5 w-12 rounded-full ${color.bg}`} aria-hidden="true" />
                      <h3 className="text-2xl font-extrabold">{course.subjects?.name}</h3>
                      <p className="mt-1 text-sm text-night-200">
                        {course.name} · {course.grade}
                      </p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          <JoinCourseForm />
        </section>

        <section aria-labelledby="pendientes">
          <h2 id="pendientes" className="mb-4 text-2xl font-extrabold">Pendientes</h2>
          {pending.length === 0 ? (
            <p className="rounded-[24px] bg-white/5 px-6 py-5 text-night-200 shadow-rim">
              {courses.length === 0 ? "Aquí verás tus tareas cuando te unas a un curso." : "¡Estás al día! No tienes nada pendiente."}
            </p>
          ) : (
            <ul className="space-y-3">
              {pending.map((task) => (
                <li key={task.id}>
                  <Link
                    href={task.href}
                    className="block rounded-[22px] bg-white/5 p-5 shadow-rim transition hover:bg-white/10"
                  >
                    <p className="text-xs font-semibold tracking-[0.12em] text-night-200 uppercase">
                      {task.units?.courses?.subjects?.name} · {task.units?.title}
                    </p>
                    <p className="mt-1 font-display text-lg font-extrabold">{task.title}</p>
                    <p className="mt-2 text-sm text-glow-300">Entrega: {formatDue(task.due_at)}</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </StudentShell>
  );
}

async function TeacherHome({ profile }: { profile: Profile }) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("subjects")
    .select("id, name, color, courses (count)")
    .order("created_at");
  const subjects = data ?? [];

  return (
    <TeacherShell>
      <p className="text-[13px] font-semibold tracking-[0.14em] text-night-500 uppercase">Panel del profesor</p>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-4xl font-extrabold md:text-5xl">Hola, {firstName(profile.fullName)}</h1>
        <Link
          href="/materias/nueva"
          className="rounded-full bg-night-900 px-6 py-3.5 font-semibold text-white transition hover:-translate-y-0.5"
        >
          + Crear materia
        </Link>
      </div>

      <h2 className="mt-10 mb-4 text-2xl font-extrabold">Mis materias</h2>
      {subjects.length === 0 ? (
        <div className="rounded-[28px] bg-cream p-8 shadow-[0_0_0_1px_var(--color-night-100)] md:p-10">
          <p className="max-w-lg leading-relaxed text-night-700">
            Aún no tienes materias. Crea la primera, por ejemplo Matemáticas, y luego agrega tus cursos.
          </p>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((subject) => {
            const color = subjectColor(subject.color);
            const count = subject.courses?.[0]?.count ?? 0;
            return (
              <li key={subject.id}>
                <Link
                  href={`/materias/${subject.id}`}
                  className={`block rounded-[24px] p-6 text-white transition hover:-translate-y-1 ${color.bg}`}
                >
                  <h3 className="text-2xl font-extrabold">{subject.name}</h3>
                  <p className="mt-6 text-sm font-semibold opacity-90">
                    {count === 1 ? "1 curso" : `${count} cursos`}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </TeacherShell>
  );
}
