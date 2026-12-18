import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { signOut } from "@/app/(auth)/actions";
import { Logo } from "@/components/Logo";
import { Star } from "@/components/Star";
import { TeacherShell } from "@/components/TeacherShell";
import { getCurrentProfile, type Profile } from "@/lib/auth";
import { SUBJECT_COLORS, isSubjectColor } from "@/lib/subjects";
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

function SignOutButton({ dark }: { dark?: boolean }) {
  return (
    <form action={signOut}>
      <button
        type="submit"
        className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
          dark ? "text-night-200 shadow-rim hover:text-white" : "bg-night-100 text-night-700 hover:bg-night-200"
        }`}
      >
        Salir
      </button>
    </form>
  );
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

function StudentHome({ profile }: { profile: Profile }) {
  return (
    <main className="flex flex-1 flex-col bg-sky text-white">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-6 md:px-8">
        <Logo className="text-4xl" />
        <SignOutButton dark />
      </header>
      <section className="mx-auto w-full max-w-5xl flex-1 px-6 pb-16 md:px-8">
        <div className="flex items-center gap-2">
          <Image src="/lumi.svg" alt="" width={120} height={110} unoptimized className="w-24 md:w-32" />
          <div>
            <h1 className="text-4xl font-extrabold md:text-5xl">¡Hola, {firstName(profile.fullName)}!</h1>
            <p className="mt-2 text-night-200">Este es tu cielo. Aquí vas a encender estrellas.</p>
          </div>
        </div>

        <div className="mt-10 rounded-[28px] bg-white/5 p-8 text-center shadow-rim md:p-12">
          <div className="mb-6 flex justify-center gap-6 text-night-200/50">
            <Star className="size-7" lit={false} />
            <Star className="size-9 -translate-y-3" lit={false} />
            <Star className="size-7" lit={false} />
          </div>
          <h2 className="text-2xl font-extrabold">Todavía no estás en ningún curso</h2>
          <p className="mx-auto mt-3 max-w-md leading-relaxed text-night-200">
            Muy pronto podrás unirte con el código que te dé tu profesor, y aparecerán aquí tus materias.
          </p>
        </div>
      </section>
    </main>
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
            const color = SUBJECT_COLORS[isSubjectColor(subject.color) ? subject.color : "blue"];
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
