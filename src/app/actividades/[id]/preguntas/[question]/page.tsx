import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TeacherShell } from "@/components/TeacherShell";
import { requireTeacher } from "@/lib/actions";
import { toDraft } from "@/lib/questions";
import { createClient } from "@/lib/supabase/server";
import { QuestionForm } from "./QuestionForm";

export const metadata: Metadata = { title: "Corregir pregunta · Lumik" };

export default function QuestionPage({ params }: PageProps<"/actividades/[id]/preguntas/[question]">) {
  return (
    <TeacherShell>
      <Suspense fallback={<p className="text-night-500">Cargando pregunta…</p>}>
        <Question params={params} />
      </Suspense>
    </TeacherShell>
  );
}

async function Question({ params }: { params: Promise<{ id: string; question: string }> }) {
  const { id, question: questionId } = await params;
  await requireTeacher();
  const supabase = await createClient();
  const { data: question } = await supabase
    .from("activity_questions")
    .select("id, kind, prompt, content, activities (title), activity_passages (title, body), activity_answers (answer, explanation)")
    .eq("id", questionId)
    .eq("activity_id", id)
    .maybeSingle();
  if (!question) notFound();

  return (
    <div className="max-w-2xl">
      <Link href={`/actividades/${id}`} className="text-sm font-semibold text-night-500 hover:text-night-900">
        ← {question.activities?.title}
      </Link>
      <h1 className="mt-6 mb-8 text-4xl font-extrabold">Corregir pregunta</h1>
      {question.activity_passages && (
        <details className="mb-8 rounded-[24px] bg-cream p-6 shadow-[0_0_0_1px_var(--color-night-100)]">
          <summary className="cursor-pointer font-semibold">Lectura: {question.activity_passages.title}</summary>
          <p className="mt-3 whitespace-pre-line text-night-700">{question.activity_passages.body}</p>
        </details>
      )}
      <QuestionForm
        id={question.id}
        kind={question.kind}
        prompt={question.prompt}
        explanation={question.activity_answers?.explanation ?? ""}
        draft={toDraft(question.content, question.activity_answers?.answer)}
      />
    </div>
  );
}
