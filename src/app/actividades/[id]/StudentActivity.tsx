import Link from "next/link";
import { notFound } from "next/navigation";
import { Star } from "@/components/Star";
import { StudentShell } from "@/components/StudentShell";
import { byQuestion, correctText, givenText } from "@/lib/questions";
import { createClient } from "@/lib/supabase/server";
import { formatDue, isOpen } from "@/lib/units";
import { AnswerForm } from "./AnswerForm";
import { Passage } from "./Passage";

/** La actividad vista por el alumno: responder, y después su resultado. */
export async function StudentActivity({ id }: { id: string }) {
  const supabase = await createClient();
  const { data: activity } = await supabase
    .from("activities")
    .select(
      "id, title, due_at, units (id, title), activity_questions (id, kind, prompt, content, passage_id, activity_passages (title, body), activity_answers (answer, explanation)), activity_attempts (answers, results, score, total)",
    )
    .eq("id", id)
    .order("position", { referencedTable: "activity_questions" })
    .maybeSingle();
  if (!activity?.units) notFound();

  const questions = activity.activity_questions ?? [];
  const attempt = activity.activity_attempts?.[0];
  const open = isOpen(activity.due_at);

  return (
    <StudentShell>
      <div className="mx-auto max-w-2xl">
        <Link href={`/unidades/${activity.units.id}`} className="text-sm font-semibold text-night-200 hover:text-white">
          ← {activity.units.title}
        </Link>
        <h1 className="mt-6 text-4xl font-extrabold md:text-5xl">{activity.title}</h1>
        <p className="mt-3 text-glow-300">Plazo: {formatDue(activity.due_at)}</p>

        {!attempt && open ? (
          <AnswerForm
            activityId={activity.id}
            questions={questions.map((q) => ({
              id: q.id,
              kind: q.kind,
              prompt: q.prompt,
              content: q.content,
              passageId: q.passage_id,
              passage: q.activity_passages,
            }))}
          />
        ) : (
          <>
            {attempt ? (
              <div className="mt-8 rounded-[28px] bg-white/5 p-7 shadow-rim">
                <p className="font-display text-4xl font-extrabold text-glow-300">
                  {attempt.score} de {attempt.total} correctas
                </p>
                <p className="mt-2 text-night-100">
                  {open ? "¡Enviada! Cuando venza el plazo verás aquí las respuestas correctas." : "Mira abajo las respuestas correctas."}
                </p>
              </div>
            ) : (
              <p className="mt-8 rounded-[24px] bg-white/5 px-6 py-5 text-night-100 shadow-rim">
                El plazo ya pasó y no alcanzaste a responder. Igual puedes aprender con las respuestas.
              </p>
            )}
            <ol className="mt-8 space-y-5">
              {questions.map((q, i) => {
                const right = attempt && byQuestion(attempt.results, q.id) === true;
                return (
                  <li key={q.id} className="space-y-5">
                    {q.activity_passages && q.passage_id !== questions[i - 1]?.passage_id && <Passage {...q.activity_passages} />}
                    <div className="rounded-[24px] bg-white/5 p-6 shadow-rim">
                      <h2 className="text-xl font-extrabold">
                        {i + 1}. {q.prompt}
                      </h2>
                      {attempt && (
                        <p className={`mt-3 flex items-start gap-2 ${right ? "text-glow-300" : "text-[#ffb3ab]"}`}>
                          <Star className="mt-1 size-4 shrink-0" lit={right} />
                          <span>
                            {right ? "Correcta" : "Casi"}: {givenText(q.kind, q.content, byQuestion(attempt.answers, q.id))}
                          </span>
                        </p>
                      )}
                      {q.activity_answers && !right && (
                        <p className="mt-2">
                          Respuesta: <strong>{correctText(q.kind, q.content, q.activity_answers.answer)}</strong>
                        </p>
                      )}
                      {q.activity_answers?.explanation && (
                        <p className="mt-2 text-night-200">{q.activity_answers.explanation}</p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </>
        )}
      </div>
    </StudentShell>
  );
}
