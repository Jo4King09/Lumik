type StarProps = { className?: string; lit?: boolean };

/** Estrella de 4 puntas: ícono de marca para lecciones, progreso y premios. */
export function Star({ className = "size-4", lit = true }: StarProps) {
  return (
    <svg
      viewBox="-16 -16 32 32"
      aria-hidden="true"
      className={className}
      fill={lit ? "currentColor" : "none"}
      stroke={lit ? "none" : "currentColor"}
      strokeWidth={lit ? 0 : 2}
    >
      <path d="M0 -15 C1.8 -4.5 4.5 -1.8 15 0 C4.5 1.8 1.8 4.5 0 15 C-1.8 4.5 -4.5 1.8 -15 0 C-4.5 -1.8 -1.8 -4.5 0 -15Z" />
    </svg>
  );
}
