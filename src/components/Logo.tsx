type LogoProps = { className?: string };

/** Logo "lumik": el punto de la i es una luz encendida. */
export function Logo({ className = "" }: LogoProps) {
  return (
    <span
      aria-label="Lumik"
      role="img"
      className={`inline-flex items-baseline font-display leading-[0.85] font-extrabold tracking-[-0.025em] ${className}`}
    >
      lum
      <span className="relative inline-block before:absolute before:top-[-0.02em] before:left-1/2 before:size-[0.17em] before:-translate-x-1/2 before:rounded-full before:bg-glow-300 before:shadow-[0_0_0.12em_0.04em_var(--color-glow-400),0_0_0.5em_0.12em_rgb(255_201_60/0.55)]">
        ı
      </span>
      k
    </span>
  );
}
