import Link from "next/link";
import { notFound } from "next/navigation";
import { byQuestion, correctText, givenText, questionItems, QUESTION_KINDS } from "@/lib/questions";
import { GRADES } from "@/lib/subjects";
import { createClient } from "@/lib/supabase/server";
import { formatDue, isOpen } from "@/lib/units";
import { activityState } from "../ActivityList";
import { deleteActivity, deleteQuestion } from "../actions";
import { ChangeDueForm, PublishForm } from "./ActivityForms";
import { GenerateForm } from "./GenerateForm";

const card = "rounded-[24px] bg-paper p-6 shadow-[0_0_0_1px_var(--color-night-100),0_12px_30px_-20px_rgb(27_31_75/0.3)]";

export async function TeacherActivity({ id }: { id: string }) {
  const supabase = await createClient();
  const { data: activity } = await supabase
    .from("activities")
    .select(
      "id, title, due_at, published_at, units (id, title, courses (name, grade, subjects (name, area_code), enrollments (student_id, profiles (full_name)))), activity_questions (id, kind, prompt, content, passage_id, activity_passages (title, body), activity_answers (answer, explanation)), activity_attempts (student_id, answers, results, score, total)",
    )
    .eq("id", id)
    .order("position", { referencedTable: "activity_questions" })
    .maybeSingle();
  if (!activity?.units?.courses) notFound();

  const unit = activity.units;
  const course = activity.units.courses;
  const areaCode = course.subjects?.area_code;
  const questions = activity.activity_questions ?? [];
  const attempts = activity.activity_attempts ?? [];
  const isDraft = !activity.published_at;
  const finished = !isDraft && !isOpen(activity.due_at);
  const grade = GRADES.findIndex((name) => name === course.grade) + 1;

  const { data: skills } =
    isDraft && areaCode
      ? await supabase
          .from("skills")
          .select("id, name")
          .eq("area_code", areaCode)
          .lte("first_grade", grade)
          .gte("last_grade", grade)
          .order("position")
      : { data: null };

  const students = (course.enrollments ?? [])
    .map((e) => ({
      id: e.student_id,
      name: e.profiles?.full_name ?? "Alumno",
      attempt: attempts.find((a) => a.student_id === e.student_id),
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "es"));

  return (
    <>
      <Link href={`/unidades/${unit.id}`} className="text-sm font-semibold text-night-500 hover:text-night-900">
        ← {course.name} · {unit.title}
      </Link>
      <h1 className="mt-6 text-4xl font-extrabold md:text-5xl">{activity.title}</h1>
      <p className="mt-3 text-night-700">
        <strong>{activityState(activity)}</strong> · {course.subjects?.name}, {course.grade}
      </p>
      <p className="mt-3 inline-flex rounded-full bg-glow-300/50 px-3 py-1 text-sm font-semibold">
        Plazo: {formatDue(activity.due_at)}
      </p>

      {isDraft && (
        <div className="mt-10">
          <GenerateForm
            activityId={activity.id}
            topic={unit.title}
            skills={skills ?? []}
            withPassage={areaCode === "language"}
          />
        </div>
      )}

      {!isDraft && (
        <section aria-labelledby="resultados" className="mt-12">
          <h2 id="resultados" className="text-2xl font-extrabold">{finished ? "Revisión" : "Resultados hasta ahora"}</h2>
          <p className="mt-1 mb-5 text-night-700">
            {attempts.length} de {students.length} {students.length === 1 ? "alumno respondió" : "alumnos respondieron"}.
            {!finished && " Los alumnos verán las respuestas correctas cuando venza el plazo."}
          </p>
          <ul className="space-y-3">
            {students.map(({ id: studentId, name, attempt }) => (
              <li key={studentId} className="rounded-[22px] bg-night-100/50 px-6 py-4">
                {attempt ? (
                  <details>
                    <summary className="flex cursor-pointer flex-wrap items-baseline justify-between gap-2 py-1">
                      <span className="font-semibold">{name}</span>
                      <span>
                        <strong className="font-display text-lg">
                          {attempt.score} de {attempt.total}
                        </strong>{" "}
                        <span className="text-sm text-night-500">Ver respuestas</span>
                      </span>
                    </summary>
                    <ol className="mt-3 space-y-3 text-sm">
                      {questions.map((q, i) => {
                        const right = byQuestion(attempt.results, q.id) === true;
                        return (
                          <li key={q.id}>
                            <p className="text-night-700">
                              {i + 1}. {q.prompt}
                            </p>
                            <p className={`font-semibold ${right ? "text-ok-700" : "text-oops-700"}`}>
                              {right ? "Correcta" : "Incorrecta"}: {givenText(q.kind, q.content, byQuestion(attempt.answers, q.id))}
                            </p>
                          </li>
                        );
                      })}
                    </ol>
                  </details>
                ) : (
                  <p className="flex flex-wrap justify-between gap-2 py-1">
                    <span className="font-semibold">{name}</span>
                    <span className="text-sm text-night-500">{finished ? "No respondió" : "Todavía no responde"}</span>
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="preguntas" className="mt-12">
        <h2 id="preguntas" className="mb-4 text-2xl font-extrabold">Preguntas ({questions.length})</h2>
        {questions.length === 0 && (
          <p className="rounded-[24px] bg-night-100/60 px-6 py-5 text-night-700">Las preguntas que crees aparecerán aquí.</p>
        )}
        <ol className="space-y-4">
          {questions.map((q, i) => {
            const rights = attempts.filter((a) => byQuestion(a.results, q.id) === true).length;
            const showPassage = q.activity_passages && q.passage_id !== questions[i - 1]?.passage_id;
            return (
              <li key={q.id} className="space-y-4">
                {showPassage && (
                  <div className="rounded-[24px] bg-cream p-6 shadow-[0_0_0_1px_var(--color-night-100)]">
                    <p className="text-sm text-night-500">Lectura</p>
                    <h3 className="text-xl font-extrabold">{q.activity_passages?.title}</h3>
                    <p className="mt-3 max-w-prose whitespace-pre-line text-night-700">{q.activity_passages?.body}</p>
                  </div>
                )}
                <div className={card}>
                  <p className="text-sm text-night-500">
                    Pregunta {i + 1} · {QUESTION_KINDS[q.kind]}
                    {attempts.length > 0 && ` · ${rights} de ${attempts.length} acertaron`}
                  </p>
                  <h3 className="mt-1 text-lg font-extrabold">{q.prompt}</h3>
                  {q.kind === "choice" && (
                    <ul className="mt-3 list-disc space-y-1 pl-5 text-night-700">
                      {questionItems(q.content).options.map((option) => (
                        <li key={option}>{option}</li>
                      ))}
                    </ul>
                  )}
                  {q.activity_answers && (
                    <p className="mt-3">
                      <span className="text-night-500">Respuesta:</span>{" "}
                      <strong>{correctText(q.kind, q.content, q.activity_answers.answer)}</strong>
                    </p>
                  )}
                  {q.activity_answers?.explanation && (
                    <p className="mt-1 text-sm text-night-700">{q.activity_answers.explanation}</p>
                  )}
                  {isDraft && (
                    <div className="mt-4 flex gap-2">
                      <Link
                        href={`/actividades/${activity.id}/preguntas/${q.id}`}
                        className="rounded-full bg-night-100 px-5 py-2.5 text-sm font-semibold transition hover:bg-night-200"
                      >
                        Corregir
                      </Link>
                      <form action={deleteQuestion}>
                        <input type="hidden" name="id" value={q.id} />
                        <input type="hidden" name="activity_id" value={activity.id} />
                        <button
                          type="submit"
                          aria-label={`Borrar pregunta ${i + 1}`}
                          className="rounded-full px-5 py-2.5 text-sm font-semibold text-oops-700 transition hover:bg-oops-500/12"
                        >
                          Borrar
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <div className="mt-12 space-y-6 border-t border-night-100 pt-8">
        {isDraft && <PublishForm activityId={activity.id} publish disabled={questions.length === 0} />}
        {!isDraft && attempts.length === 0 && <PublishForm activityId={activity.id} publish={false} />}
        {!finished && <ChangeDueForm activityId={activity.id} />}
        <details>
          <summary className="cursor-pointer font-semibold text-oops-700">Borrar actividad</summary>
          <form action={deleteActivity} className="mt-3">
            <input type="hidden" name="id" value={activity.id} />
            <p className="mb-3 text-night-700">Se borran también sus preguntas y los resultados de los alumnos. No se puede deshacer.</p>
            <button
              type="submit"
              className="rounded-full bg-oops-500/12 px-6 py-3 font-semibold text-oops-700 transition hover:bg-oops-500/20"
            >
              Sí, borrar todo
            </button>
          </form>
        </details>
      </div>
    </>
  );
}
