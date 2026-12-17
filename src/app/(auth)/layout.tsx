import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="flex flex-1 bg-sky text-white">
      <div className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-6 py-10 md:grid-cols-[1fr_440px] md:px-8">
        <div className="hidden md:block">
          <Link href="/" aria-label="Volver al inicio">
            <Logo className="text-7xl" />
          </Link>
          <p className="mt-5 max-w-[22ch] text-2xl leading-snug text-night-200">
            Iluminamos el camino <span className="text-glow-300">para aprender.</span>
          </p>
          <Image
            src="/lumi.svg"
            alt=""
            width={320}
            height={293}
            unoptimized
            className="mt-10 w-72 animate-drift"
          />
        </div>
        <div>
          <Link href="/" aria-label="Volver al inicio" className="mb-8 block md:hidden">
            <Logo className="text-5xl" />
          </Link>
          <div className="rounded-[28px] bg-cream p-7 text-night-900 shadow-[0_30px_80px_-30px_rgb(0_0_0/0.6)] md:p-9">
            {children}
          </div>
        </div>
      </div>
    </main>
  );
}
