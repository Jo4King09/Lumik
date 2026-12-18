import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TeacherShell } from "@/components/TeacherShell";
import { requireTeacher } from "@/lib/actions";
import { createClient } from "@/lib/supabase/server";
import { formatDue, formatGrade } from "@/lib/units";
import { GradeForm } from "./GradeForm";

export const metadata: Metadata = { title: "Entregas · Lumik" };

export default function AssignmentPage({ params }: PageProps<"/tareas/[id]">) {
  return (
    <TeacherShell>
      <Suspense fallback={<p className="text-night-500">Cargando entregas…</p>}>
        <Submissions params={params} />
      </Suspense>
    </TeacherShell>
  );
}

const dateFormat = new Intl.DateTimeFormat("es-CL", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "America/Santiago",
});

async function Submissions({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireTeacher();

  const supabase = await createClient();
  const { data: task } = await supabase
    .from("assignments")
    .select(
      "id, title, instructions, due_at, units (id, title, courses (name, enrollments (student_id, profiles (full_name)))), submissions (id, student_id, body, submitted_at, grade, feedback)",
    )
    .eq("id", id)
    .maybeSingle();
  if (!task || !task.units) notFound();

  const unit = task.units;
  const submissions = task.submissions ?? [];
  const students = (unit.courses?.enrollments ?? [])
    .map((e) => ({
      id: e.student_id,
      name: e.profiles?.full_name ?? "Alumno",
      submission: submissions.find((s) => s.student_id === e.student_id),
    }))
    .sort((a, b) => Number(Boolean(b.submission)) - Number(Boolean(a.submission)) || a.name.localeCompare(b.name, "es"));
  const graded = submissions.filter((s) => s.grade != null).length;

  return (
    <>
      <Link href={`/unidades/${unit.id}`} className="text-sm font-semibold text-night-500 hover:text-night-900">
        ← {unit.courses?.name} · {unit.title}
      </Link>
      <h1 className="mt-6 text-4xl font-extrabold md:text-5xl">{task.title}</h1>
      <p className="mt-3 inline-flex rounded-full bg-glow-300/50 px-3 py-1 text-sm font-semibold">Entrega: {formatDue(task.due_at)}</p>
      {task.instructions && <p className="mt-4 max-w-2xl whitespace-pre-line text-night-700">{task.instructions}</p>}

      <p className="mt-8 text-night-700">
        <strong>{submissions.length}</strong> de {students.length} {students.length === 1 ? "alumno entregó" : "alumnos entregaron"} ·{" "}
        <strong>{graded}</strong> con nota
      </p>

      {students.length === 0 ? (
        <p className="mt-6 rounded-[24px] bg-night-100/60 px-6 py-5 text-night-700">
          Todavía no hay alumnos en este curso.
        </p>
      ) : (
        <ul className="mt-6 space-y-4">
          {students.map(({ id: studentId, name, submission }) => (
            <li key={studentId} className="rounded-[24px] bg-paper p-6 shadow-[0_0_0_1px_var(--color-night-100),0_12px_30px_-20px_rgb(27_31_75/0.3)]">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-xl font-extrabold">{name}</h2>
                {submission ? (
                  <p className="text-sm text-night-500">Entregó el {dateFormat.format(new Date(submission.submitted_at))}</p>
                ) : (
                  <p className="text-sm font-semibold text-night-500">Sin entrega</p>
                )}
              </div>
              {submission && (
                <>
                  <p className="mt-3 whitespace-pre-line rounded-2xl bg-cream px-5 py-4 text-night-900">{submission.body}</p>
                  {submission.grade != null && (
                    <p className="mt-3 text-sm text-night-700">
                      Nota actual: <strong className="font-display text-lg">{formatGrade(Number(submission.grade))}</strong>
                    </p>
                  )}
                  <GradeForm
                    submissionId={submission.id}
                    assignmentId={task.id}
                    grade={submission.grade != null ? formatGrade(Number(submission.grade)) : ""}
                    feedback={submission.feedback ?? ""}
                  />
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
