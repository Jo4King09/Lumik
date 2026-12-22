import Link from "next/link";
import { signOut } from "@/app/(auth)/actions";
import { Logo } from "@/components/Logo";

/** Marco del alumno: su cielo de noche. */
export function StudentShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex flex-1 flex-col bg-sky text-white">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-6 md:px-8">
        <Link href="/inicio" aria-label="Ir a mi cielo">
          <Logo className="text-4xl" />
        </Link>
        <form action={signOut}>
          <button
            type="submit"
            className="rounded-full px-5 py-2.5 text-sm font-semibold text-night-200 shadow-rim transition hover:text-white"
          >
            Salir
          </button>
        </form>
      </header>
      <section className="mx-auto w-full max-w-5xl flex-1 px-6 pb-16 md:px-8">{children}</section>
    </main>
  );
}
