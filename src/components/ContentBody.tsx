import { FileLink } from "@/components/FileLink";
import { fileUrl } from "@/lib/files";
import { youtubeId } from "@/lib/units";

type Content = { kind: string; title: string; body: string | null; url: string | null; file_path: string | null; file_name: string | null };

export const CONTENT_LABEL: Record<string, string> = { text: "Texto", video: "Video", link: "Enlace", pdf: "PDF", image: "Imagen" };

/** Cuerpo de un contenido de la unidad: texto, video de YouTube o enlace. */
export function ContentBody({ item }: { item: Content }) {
  const videoId = item.kind === "video" && item.url ? youtubeId(item.url) : null;
  return (
    <>
      {item.kind === "text" && <p className="mt-3 whitespace-pre-line text-night-700">{item.body}</p>}
      {videoId && (
        <div className="mt-4 aspect-video overflow-hidden rounded-2xl bg-night-950">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${videoId}`}
            title={item.title}
            className="size-full"
            loading="lazy"
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}
      {item.kind === "link" && item.url && (
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-block max-w-full truncate font-semibold text-night-700 underline decoration-night-200 underline-offset-4 hover:decoration-night-500"
        >
          {item.url}
        </a>
      )}
      {item.kind === "pdf" && item.file_path && <FileLink path={item.file_path} name={item.file_name ?? "Abrir PDF"} />}
      {item.kind === "image" && item.file_path && (
        // La imagen es privada: pasa por /archivos, que next/image no puede optimizar.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={fileUrl(item.file_path)} alt={item.title} loading="lazy" className="mt-4 w-full rounded-2xl" />
      )}
      {item.kind !== "text" && item.body && <p className="mt-3 text-night-700">{item.body}</p>}
    </>
  );
}
