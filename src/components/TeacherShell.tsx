import Link from "next/link";
import { signOut } from "@/app/(auth)/actions";
import { Logo } from "@/components/Logo";

/** Marco del panel del profesor: claro y tranquilo. */
export function TeacherShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex flex-1 flex-col bg-paper">
      <header className="border-b border-night-100">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-5 md:px-8">
          <Link href="/inicio" aria-label="Ir al inicio">
            <Logo className="text-4xl text-night-900" />
          </Link>
          <form action={signOut}>
            <button
              type="submit"
              className="rounded-full bg-night-100 px-5 py-2.5 text-sm font-semibold text-night-700 transition hover:bg-night-200"
            >
              Salir
            </button>
          </form>
        </div>
      </header>
      <section className="mx-auto w-full max-w-5xl flex-1 px-6 py-10 md:px-8 md:py-12">{children}</section>
    </main>
  );
}
