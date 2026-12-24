import Link from "next/link";
import { notFound } from "next/navigation";
import { CONTENT_LABEL, ContentBody } from "@/components/ContentBody";
import { StudentShell } from "@/components/StudentShell";
import { FileLink } from "@/components/FileLink";
import { createClient } from "@/lib/supabase/server";
import { subjectColor } from "@/lib/subjects";
import { formatDue, formatGrade, isOpen } from "@/lib/units";
import { SubmitAssignmentForm } from "./SubmitAssignmentForm";

/** La unidad vista por el alumno: el contenido como páginas y sus tareas. */
export async function StudentUnit({ id }: { id: string }) {
  const supabase = await createClient();
  const { data: unit } = await supabase
    .from("units")
    .select(
      "id, title, courses (id, name, subjects (name, color)), contents (id, kind, title, body, url, file_path, file_name, created_at), assignments (id, title, instructions, due_at, file_path, file_name, submissions (body, submitted_at, grade, feedback)), activities (id, title, due_at, activity_attempts (score, total))",
    )
    .eq("id", id)
    .order("created_at", { referencedTable: "contents" })
    .order("due_at", { referencedTable: "assignments" })
    .order("due_at", { referencedTable: "activities" })
    .maybeSingle();
  if (!unit || !unit.courses) notFound();

  const course = unit.courses;
  const color = subjectColor(course.subjects?.color);
  const contents = unit.contents ?? [];
  const assignments = unit.assignments ?? [];
  const activities = unit.activities ?? [];

  return (
    <StudentShell>
      <Link href={`/cursos/${course.id}`} className="text-sm font-semibold text-night-200 hover:text-white">
        ← {course.subjects?.name}
      </Link>
      <div className="mt-6">
        <span className={`mb-4 block h-1.5 w-14 rounded-full ${color.bg}`} aria-hidden="true" />
        <h1 className="text-4xl font-extrabold md:text-5xl">{unit.title}</h1>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section aria-labelledby="estudiar">
          <h2 id="estudiar" className="mb-4 text-2xl font-extrabold">Para estudiar</h2>
          {contents.length === 0 ? (
            <p className="rounded-[24px] bg-white/5 px-6 py-5 text-night-200 shadow-rim">
              Tu profesor todavía no sube contenido a esta unidad.
            </p>
          ) : (
            <ul className="space-y-5">
              {contents.map((item) => (
                <li
                  key={item.id}
                  className="rounded-[24px] bg-cream p-6 text-night-900 shadow-[0_0_0_1px_rgb(255_224_138/0.35),0_18px_50px_-20px_rgb(255_201_60/0.35)]"
                >
                  <p className="text-xs font-semibold tracking-[0.12em] text-night-500 uppercase">{CONTENT_LABEL[item.kind]}</p>
                  <h3 className="mt-1 text-xl font-extrabold">{item.title}</h3>
                  <ContentBody item={item} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-10">
        {activities.length > 0 && (
          <section aria-labelledby="actividades">
            <h2 id="actividades" className="mb-4 text-2xl font-extrabold">Actividades</h2>
            <ul className="space-y-4">
              {activities.map((activity) => {
                const attempt = activity.activity_attempts?.[0];
                const open = isOpen(activity.due_at);
                return (
                  <li key={activity.id}>
                    <Link
                      href={`/actividades/${activity.id}`}
                      className="block rounded-[24px] bg-white/5 p-6 shadow-rim transition hover:bg-white/10"
                    >
                      <h3 className="font-display text-xl font-extrabold">{activity.title}</h3>
                      <p className="mt-2 text-sm text-glow-300">Plazo: {formatDue(activity.due_at)}</p>
                      <p className="mt-3 font-semibold">
                        {attempt
                          ? `${attempt.score} de ${attempt.total} correctas`
                          : open
                            ? "Responder →"
                            : "Ver las respuestas →"}
                      </p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <section aria-labelledby="tareas">
          <h2 id="tareas" className="mb-4 text-2xl font-extrabold">Tareas</h2>
          {assignments.length === 0 ? (
            <p className="rounded-[24px] bg-white/5 px-6 py-5 text-night-200 shadow-rim">No hay tareas en esta unidad.</p>
          ) : (
            <ul className="space-y-4">
              {assignments.map((task) => {
                const submission = task.submissions?.[0];
                const open = isOpen(task.due_at);
                const graded = submission?.grade != null;
                return (
                  <li key={task.id} id={`tarea-${task.id}`} className="scroll-mt-6 rounded-[24px] bg-white/5 p-6 shadow-rim">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <h3 className="font-display text-xl font-extrabold">{task.title}</h3>
                      <Status submitted={Boolean(submission)} graded={graded} open={open} />
                    </div>
                    <p className="mt-2 text-sm text-glow-300">Entrega: {formatDue(task.due_at)}</p>
                    {task.instructions && <p className="mt-3 whitespace-pre-line text-night-100">{task.instructions}</p>}
                  {task.file_path && <FileLink path={task.file_path} name={task.file_name ?? "Archivo"} />}

                    {graded && submission ? (
                      <div className="mt-5 rounded-2xl bg-night-950/60 p-5">
                        <p className="text-xs tracking-[0.14em] text-night-200 uppercase">Tu nota</p>
                        <p className="font-display text-5xl font-extrabold text-glow-300">{formatGrade(Number(submission.grade))}</p>
                        {submission.feedback && <p className="mt-3 whitespace-pre-line text-night-100">{submission.feedback}</p>}
                        <details className="mt-4 text-sm text-night-200">
                          <summary className="cursor-pointer font-semibold">Ver lo que entregaste</summary>
                          <p className="mt-2 whitespace-pre-line">{submission.body}</p>
                        </details>
                      </div>
                    ) : open ? (
                      <SubmitAssignmentForm assignmentId={task.id} unitId={unit.id} previous={submission?.body} />
                    ) : submission ? (
                      <p className="mt-4 text-sm text-night-200">Entregaste a tiempo. Tu profesor todavía no pone nota.</p>
                    ) : (
                      <p className="mt-4 text-sm text-[#ffb3ab]">La fecha de entrega ya pasó.</p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
        </div>
      </div>
    </StudentShell>
  );
}

function Status({ submitted, graded, open }: { submitted: boolean; graded: boolean; open: boolean }) {
  const [label, style] = graded
    ? ["Con nota", "bg-glow-400 text-night-950"]
    : submitted
      ? ["Entregada", "bg-night-500 text-white"]
      : open
        ? ["Pendiente", "bg-white/10 text-night-100"]
        : ["Sin entregar", "bg-oops-500/20 text-[#ffb3ab]"];
  return <span className={`rounded-full px-3 py-1 text-xs font-semibold ${style}`}>{label}</span>;
}
