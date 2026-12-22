import { fileUrl } from "@/lib/files";

export function FileLink({ path, name }: { path: string; name: string }) {
  return (
    <a
      href={fileUrl(path)}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-4 flex max-w-full items-center gap-3 rounded-2xl bg-night-900 px-5 py-3.5 text-white transition hover:bg-night-700"
    >
      <span className="min-w-0 flex-1 truncate font-semibold">{name}</span>
      <span className="shrink-0 text-sm font-semibold text-glow-300">Abrir</span>
    </a>
  );
}
