import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { TeacherShell } from "@/components/TeacherShell";
import { requireReviewer } from "@/lib/auth";
import { QUESTION_KINDS, QUESTION_STATUSES, isQuestionStatus, type QuestionStatus } from "@/lib/questions";
import { GRADES } from "@/lib/subjects";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Revisar preguntas · Lumik" };

const PAGE_SIZE = 50;

export default function ReviewPage({ searchParams }: PageProps<"/revisar">) {
  return (
    <TeacherShell>
      <Link href="/inicio" className="text-sm font-semibold text-night-500 hover:text-night-900">
        ← Inicio
      </Link>
      <h1 className="mt-6 text-4xl font-extrabold md:text-5xl">Revisar preguntas</h1>
      <p className="mt-2 max-w-2xl text-night-700">Los alumnos solo ven las preguntas aprobadas.</p>
      <Link
        href="/revisar/crear"
        className="mt-6 inline-block rounded-full bg-night-900 px-6 py-3.5 font-semibold text-white transition hover:-translate-y-0.5"
      >
        Crear preguntas con IA
      </Link>
      <Suspense fallback={<p className="mt-8 text-night-500">Cargando preguntas…</p>}>
        <QuestionList searchParams={searchParams} />
      </Suspense>
    </TeacherShell>
  );
}

async function QuestionList({ searchParams }: { searchParams: PageProps<"/revisar">["searchParams"] }) {
  await requireReviewer();
  const { estado } = await searchParams;
  const status: QuestionStatus = isQuestionStatus(estado) ? estado : "draft";

  const supabase = await createClient();
  const { data, count } = await supabase
    .from("questions")
    .select("id, kind, prompt, grade, made_by_ai, learning_areas (name), skills (name)", { count: "exact" })
    .eq("status", status)
    .order("created_at")
    .order("grade")
    .limit(PAGE_SIZE);
  const questions = data ?? [];

  return (
    <>
      <nav aria-label="Estado" className="mt-8 mb-6 flex flex-wrap gap-2">
        {Object.entries(QUESTION_STATUSES).map(([value, { plural }]) => (
          <Link
            key={value}
            href={`/revisar?estado=${value}`}
            aria-current={value === status ? "page" : undefined}
            className="rounded-full bg-night-100 px-5 py-3 text-sm font-semibold text-night-700 transition hover:bg-night-200 aria-[current=page]:bg-night-900 aria-[current=page]:text-white"
          >
            {plural}
          </Link>
        ))}
      </nav>

      {questions.length === 0 ? (
        <p className="rounded-[24px] bg-cream p-8 text-night-700">
          {status === "draft" ? "No queda nada por revisar." : "Aún no hay preguntas aquí."}
        </p>
      ) : (
        <ul className="divide-y divide-night-100">
          {questions.map((q) => (
            <li key={q.id}>
              <Link href={`/revisar/${q.id}`} className="block py-5 transition hover:bg-night-100/40">
                <p className="text-sm text-night-500">
                  {[GRADES[q.grade - 1], q.learning_areas?.name, q.skills?.name, QUESTION_KINDS[q.kind], q.made_by_ai && "Creada con IA"]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                <p className="mt-1 font-display text-xl font-extrabold">{q.prompt}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {(count ?? 0) > PAGE_SIZE && (
        <p className="mt-6 text-sm text-night-500">
          Mostrando las primeras {PAGE_SIZE} de {count}.
        </p>
      )}
    </>
  );
}
