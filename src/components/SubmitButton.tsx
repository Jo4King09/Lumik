import { Star } from "@/components/Star";

type SubmitButtonProps = { pending: boolean; children: React.ReactNode; pendingText: string };

export function SubmitButton({ pending, children, pendingText }: SubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-glow-400 px-7 py-4 font-semibold text-night-950 shadow-halo-sm transition hover:-translate-y-0.5 hover:shadow-halo-lg disabled:translate-y-0 disabled:opacity-70"
    >
      <Star className="size-3.5" />
      {pending ? pendingText : children}
    </button>
  );
}
