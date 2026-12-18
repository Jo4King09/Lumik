import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { Star } from "@/components/Star";

const steps = [
  {
    title: "El profesor arma su materia",
    text: "Crea cursos y unidades, sube contenido, asigna tareas y escribe las preguntas de los juegos.",
  },
  {
    title: "El alumno enciende estrellas",
    text: "Cada lección corta que completa enciende una estrella. Lumi lo acompaña y celebra cada acierto.",
  },
  {
    title: "La unidad se vuelve constelación",
    text: "Al encender todas las estrellas de una unidad, aparece su constelación. El profesor ve el avance de cada alumno.",
  },
];

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <header className="relative overflow-hidden bg-sky text-white">
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 640"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 size-full"
        >
          <path
            d="M-20 560 C240 520 360 600 560 520 S 880 300 1060 330"
            fill="none"
            stroke="#ffc93c"
            strokeOpacity=".5"
            strokeWidth="2.5"
            strokeDasharray="2 14"
            strokeLinecap="round"
          />
        </svg>
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-6 py-16 md:grid-cols-[1.15fr_1fr] md:px-8 md:py-24">
          <div>
            <h1>
              <Logo className="text-[84px] md:text-[150px]" />
            </h1>
            <p className="mt-6 mb-9 max-w-[24ch] text-xl leading-snug text-night-200 md:text-2xl">
              Iluminamos el camino <span className="text-glow-300">para aprender.</span>
            </p>
            <div className="flex flex-wrap gap-3.5">
              <Link
                href="/registro"
                className="inline-flex items-center gap-2.5 rounded-full bg-glow-400 px-7 py-4 font-semibold text-night-950 shadow-halo-sm transition hover:-translate-y-0.5 hover:shadow-halo-lg"
              >
                <Star className="size-3.5" />
                Empezar
              </Link>
              <Link
                href="/ingresar"
                className="inline-flex items-center rounded-full px-7 py-4 font-semibold text-white shadow-[inset_0_0_0_1.5px_rgb(201_204_239/0.45)] transition hover:-translate-y-0.5"
              >
                Ya tengo cuenta
              </Link>
            </div>
          </div>
          <Image
            src="/lumi.svg"
            alt="Lumi, la luciérnaga de Lumik"
            width={440}
            height={403}
            priority
            unoptimized
            className="w-60 animate-drift justify-self-center md:w-full md:max-w-[440px]"
          />
        </div>
      </header>

      <section id="como-funciona" className="mx-auto w-full max-w-6xl px-6 py-20 md:px-8">
        <p className="mb-3 text-[13px] font-semibold tracking-[0.14em] text-night-500 uppercase">
          Cómo funciona
        </p>
        <h2 className="mb-10 text-4xl font-extrabold md:text-5xl">Cada unidad es una constelación</h2>
        <ol className="grid gap-5 md:grid-cols-3">
          {steps.map((step, i) => (
            <li
              key={step.title}
              className="rounded-[28px] bg-paper p-7 shadow-[0_0_0_1px_var(--color-night-100),0_12px_30px_-18px_rgb(27_31_75/0.25)]"
            >
              <span className="mb-5 flex size-11 items-center justify-center rounded-full bg-night-900 text-glow-400">
                <Star className="size-5" lit={i < 2} />
              </span>
              <h3 className="mb-2 text-2xl font-extrabold">{step.title}</h3>
              <p className="leading-relaxed text-night-700">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <footer className="mt-auto bg-night-950 px-6 py-8 text-center text-sm text-night-200">
        <Logo className="mb-2 text-3xl text-white" />
        <p>Iluminamos el camino para aprender.</p>
      </footer>
    </main>
  );
}
