/** Saca el id de un video de YouTube desde sus formas de enlace más comunes. */
export function youtubeId(raw: string): string | null {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^(www\.|m\.)/, "");
  let id: string | null = null;
  if (host === "youtu.be") id = url.pathname.slice(1).split("/")[0];
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (url.pathname === "/watch") id = url.searchParams.get("v");
    else {
      const match = url.pathname.match(/^\/(embed|shorts|live)\/([^/]+)/);
      id = match?.[2] ?? null;
    }
  }
  return id && /^[\w-]{6,20}$/.test(id) ? id : null;
}

export const CONTENT_KINDS = {
  text: "Texto",
  link: "Enlace",
  video: "Video de YouTube",
  pdf: "PDF",
  image: "Imagen",
} as const;

export type ContentKind = keyof typeof CONTENT_KINDS;

export function isContentKind(value: string): value is ContentKind {
  return value in CONTENT_KINDS;
}

const dueFormat = new Intl.DateTimeFormat("es-CL", {
  weekday: "long",
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "America/Santiago",
});

/** Fecha de entrega legible en hora de Chile, ej. "viernes, 20 de diciembre, 23:59". */
export function formatDue(iso: string) {
  return dueFormat.format(new Date(iso));
}

/** La fecha se elige en la hora del navegador y se envía en formato ISO (UTC). */
export function dueToUtc(formData: FormData) {
  const local = formData.get("due_local");
  if (typeof local === "string" && local) formData.set("due_at", new Date(local).toISOString());
}

/** Nota chilena con coma decimal, ej. 6,5. */
export function formatGrade(grade: number) {
  return grade.toFixed(1).replace(".", ",");
}

/** ¿Todavía se puede entregar? */
export function isOpen(dueAt: string) {
  return new Date(dueAt).getTime() > Date.now();
}
