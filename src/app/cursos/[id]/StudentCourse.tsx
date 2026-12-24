import Link from "next/link";
import { notFound } from "next/navigation";
import { Star } from "@/components/Star";
import { StudentShell } from "@/components/StudentShell";
import { subjectColor } from "@/lib/subjects";
import { isOpen } from "@/lib/units";
import { createClient } from "@/lib/supabase/server";

/** El curso visto por el alumno: sus unidades como estrellas de una constelación. */
export async function StudentCourse({ id }: { id: string }) {
  const supabase = await createClient();
  const { data: course } = await supabase
    .from("courses")
    .select("id, name, grade, subjects (name, color), units (id, title, position, contents (count), assignments (id, due_at, submissions (id)), activities (id, due_at, activity_attempts (score)))")
    .eq("id", id)
    .order("position", { referencedTable: "units" })
    .maybeSingle();
  if (!course) notFound();

  const color = subjectColor(course.subjects?.color);
  const units = course.units ?? [];

  return (
    <StudentShell>
      <Link href="/inicio" className="text-sm font-semibold text-night-200 hover:text-white">
        ← Mi cielo
      </Link>
      <div className="mt-6">
        <span className={`mb-4 block h-1.5 w-14 rounded-full ${color.bg}`} aria-hidden="true" />
        <h1 className="text-4xl font-extrabold md:text-5xl">{course.subjects?.name}</h1>
        <p className="mt-2 text-night-200">
          {course.name} · {course.grade}
        </p>
      </div>

      {units.length === 0 ? (
        <p className="mt-10 rounded-[24px] bg-white/5 px-6 py-5 text-night-200 shadow-rim">
          Tu profesor todavía no agrega unidades. Vuelve pronto.
        </p>
      ) : (
        <ol className="relative mt-10 space-y-5 before:absolute before:top-7 before:bottom-7 before:left-[27px] before:border-l-2 before:border-dashed before:border-night-500/50">
          {units.map((unit, index) => {
            const contents = unit.contents?.[0]?.count ?? 0;
            const tasks = unit.assignments ?? [];
            const activities = unit.activities ?? [];
            const pending =
              tasks.filter((t) => isOpen(t.due_at) && (t.submissions ?? []).length === 0).length +
              activities.filter((a) => isOpen(a.due_at) && (a.activity_attempts ?? []).length === 0).length;
            return (
              <li key={unit.id} className="relative">
                <Link href={`/unidades/${unit.id}`} className="group flex items-center gap-5">
                  <span className="relative z-10 grid size-14 shrink-0 place-items-center rounded-full bg-night-900 text-glow-400 shadow-[0_0_0_6px_var(--color-night-950)] transition group-hover:shadow-[0_0_0_6px_var(--color-night-950),0_0_28px_rgb(255_201_60/0.55)]">
                    <Star className="size-6" />
                  </span>
                  <span className="min-w-0 flex-1 rounded-[22px] bg-white/5 px-5 py-4 shadow-rim transition group-hover:bg-white/10">
                    <span className="block text-xs font-semibold tracking-[0.12em] text-night-200 uppercase">Unidad {index + 1}</span>
                    <span className="block truncate font-display text-xl font-extrabold">{unit.title}</span>
                    <span className="mt-0.5 block text-sm text-night-200">
                      {contents} {contents === 1 ? "contenido" : "contenidos"}
                      {pending > 0 && <span className="text-glow-300"> · {pending} {pending === 1 ? "pendiente" : "pendientes"}</span>}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </StudentShell>
  );
}
