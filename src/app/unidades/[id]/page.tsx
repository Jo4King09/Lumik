import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TeacherShell } from "@/components/TeacherShell";
import { createClient } from "@/lib/supabase/server";
import { SUBJECT_COLORS, isSubjectColor } from "@/lib/subjects";
import { requireTeacher } from "@/lib/teacher";
import { formatDue, youtubeId } from "@/lib/units";
import { deleteAssignment, deleteContent } from "../actions";
import { NewAssignmentForm } from "./NewAssignmentForm";
import { NewContentForm } from "./NewContentForm";

export const metadata: Metadata = { title: "Unidad · Lumik" };

export default function UnitPage({ params }: PageProps<"/unidades/[id]">) {
  return (
    <TeacherShell>
      <Suspense fallback={<p className="text-night-500">Cargando unidad…</p>}>
        <UnitDetail params={params} />
      </Suspense>
    </TeacherShell>
  );
}

const card = "rounded-[24px] bg-paper p-6 shadow-[0_0_0_1px_var(--color-night-100),0_12px_30px_-20px_rgb(27_31_75/0.3)]";

async function UnitDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireTeacher();

  const supabase = await createClient();
  const { data: unit } = await supabase
    .from("units")
    .select(
      "id, title, courses (id, name, subjects (name, color)), contents (id, kind, title, body, url, created_at), assignments (id, title, instructions, due_at)",
    )
    .eq("id", id)
    .order("created_at", { referencedTable: "contents" })
    .order("due_at", { referencedTable: "assignments" })
    .maybeSingle();
  if (!unit || !unit.courses) notFound();

  const course = unit.courses;
  const subjectColor = course.subjects?.color ?? "blue";
  const color = SUBJECT_COLORS[isSubjectColor(subjectColor) ? subjectColor : "blue"];
  const contents = unit.contents ?? [];
  const assignments = unit.assignments ?? [];

  return (
    <>
      <Link href={`/cursos/${course.id}`} className="text-sm font-semibold text-night-500 hover:text-night-900">
        ← {course.subjects?.name} · {course.name}
      </Link>
      <div className="mt-6 flex items-start gap-4">
        <span className={`mt-1 size-12 shrink-0 rounded-2xl ${color.bg}`} aria-hidden="true" />
        <div>
          <p className="text-sm text-night-500">Unidad</p>
          <h1 className="text-4xl font-extrabold md:text-5xl">{unit.title}</h1>
        </div>
      </div>

      <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section aria-labelledby="contenido">
          <h2 id="contenido" className="mb-4 text-2xl font-extrabold">Contenido</h2>
          {contents.length === 0 ? (
            <p className="mb-6 rounded-[24px] bg-night-100/60 px-6 py-5 text-night-700">
              Sube lo que tus alumnos van a estudiar: un texto, un enlace o un video.
            </p>
          ) : (
            <ul className="mb-6 space-y-4">
              {contents.map((item) => {
                const videoId = item.kind === "video" && item.url ? youtubeId(item.url) : null;
                return (
                  <li key={item.id} className={card}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold tracking-[0.12em] text-night-500 uppercase">
                          {item.kind === "text" ? "Texto" : item.kind === "video" ? "Video" : "Enlace"}
                        </p>
                        <h3 className="mt-1 text-xl font-extrabold">{item.title}</h3>
                      </div>
                      <DeleteButton action={deleteContent} id={item.id} unitId={unit.id} label={`Borrar ${item.title}`} />
                    </div>
                    {item.kind === "text" && <p className="mt-3 whitespace-pre-line text-night-700">{item.body}</p>}
                    {videoId && (
                      <div className="mt-4 aspect-video overflow-hidden rounded-2xl bg-night-950">
                        <iframe
                          src={`https://www.youtube-nocookie.com/embed/${videoId}`}
                          title={item.title}
                          className="size-full"
                          loading="lazy"
                          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    )}
                    {item.kind === "link" && item.url && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-block max-w-full truncate font-semibold text-night-700 underline decoration-night-200 underline-offset-4 hover:decoration-night-500"
                      >
                        {item.url}
                      </a>
                    )}
                    {item.kind !== "text" && item.body && <p className="mt-3 text-night-700">{item.body}</p>}
                  </li>
                );
              })}
            </ul>
          )}
          <NewContentForm unitId={unit.id} />
        </section>

        <section aria-labelledby="tareas">
          <h2 id="tareas" className="mb-4 text-2xl font-extrabold">Tareas</h2>
          {assignments.length === 0 ? (
            <p className="mb-6 rounded-[24px] bg-night-100/60 px-6 py-5 text-night-700">
              Aún no hay tareas en esta unidad.
            </p>
          ) : (
            <ul className="mb-6 space-y-4">
              {assignments.map((task) => (
                <li key={task.id} className={card}>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-xl font-extrabold">{task.title}</h3>
                    <DeleteButton action={deleteAssignment} id={task.id} unitId={unit.id} label={`Borrar ${task.title}`} />
                  </div>
                  <p className="mt-2 inline-flex rounded-full bg-glow-300/50 px-3 py-1 text-sm font-semibold text-night-900">
                    Entrega: {formatDue(task.due_at)}
                  </p>
                  {task.instructions && <p className="mt-3 whitespace-pre-line text-night-700">{task.instructions}</p>}
                </li>
              ))}
            </ul>
          )}
          <NewAssignmentForm unitId={unit.id} />
        </section>
      </div>
    </>
  );
}

function DeleteButton({
  action,
  id,
  unitId,
  label,
}: {
  action: (formData: FormData) => Promise<void>;
  id: string;
  unitId: string;
  label: string;
}) {
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="unit_id" value={unitId} />
      <button
        type="submit"
        aria-label={label}
        className="shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold text-night-500 transition hover:bg-oops-500/12 hover:text-oops-700"
      >
        Borrar
      </button>
    </form>
  );
}
