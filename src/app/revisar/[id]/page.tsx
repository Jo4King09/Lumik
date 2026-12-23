import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TeacherShell } from "@/components/TeacherShell";
import { requireReviewer } from "@/lib/auth";
import { QUESTION_KINDS, QUESTION_STATUSES, toDraft } from "@/lib/questions";
import { GRADES } from "@/lib/subjects";
import { createClient } from "@/lib/supabase/server";
import { ReviewForm } from "./ReviewForm";

export const metadata: Metadata = { title: "Revisar pregunta · Lumik" };

export default function ReviewQuestionPage({ params }: PageProps<"/revisar/[id]">) {
  return (
    <TeacherShell>
      <Link href="/revisar" className="text-sm font-semibold text-night-500 hover:text-night-900">
        ← Revisar preguntas
      </Link>
      <Suspense fallback={<p className="mt-6 text-night-500">Cargando pregunta…</p>}>
        <Question params={params} />
      </Suspense>
    </TeacherShell>
  );
}

async function Question({ params }: { params: Promise<{ id: string }> }) {
  await requireReviewer();
  const { id } = await params;
  const supabase = await createClient();
  const { data: question } = await supabase
    .from("questions")
    .select(
      "id, kind, prompt, content, difficulty, status, grade, learning_areas (name), skills (name), passages (title, body, source), question_answers (answer, explanation)",
    )
    .eq("id", id)
    .maybeSingle();
  if (!question) notFound();

  const { passages: passage, question_answers: saved } = question;

  return (
    <>
      <h1 className="mt-6 text-3xl font-extrabold md:text-4xl">{QUESTION_KINDS[question.kind]}</h1>
      <p className="mt-2 text-night-700">
        {[GRADES[question.grade - 1], question.learning_areas?.name, question.skills?.name].filter(Boolean).join(" · ")}
        {" · "}
        <strong>{QUESTION_STATUSES[question.status].label}</strong>
      </p>

      <div className={passage ? "mt-8 grid items-start gap-8 lg:grid-cols-2" : "mt-8 max-w-2xl"}>
        {passage && (
          <article className="rounded-[24px] bg-cream p-6 md:p-7">
            <h2 className="text-2xl font-extrabold">{passage.title}</h2>
            <p className="mt-4 leading-relaxed whitespace-pre-line">{passage.body}</p>
            <p className="mt-4 text-sm text-night-500">{passage.source}</p>
          </article>
        )}
        <ReviewForm
          id={question.id}
          kind={question.kind}
          prompt={question.prompt}
          difficulty={question.difficulty}
          explanation={saved?.explanation ?? ""}
          draft={toDraft(question.content, saved?.answer)}
        />
      </div>
    </>
  );
}
