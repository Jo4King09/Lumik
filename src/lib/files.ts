export const FILES_BUCKET = "materials";
export const MAX_FILE_BYTES = 50 * 1024 * 1024;

const EXTENSIONS: Record<string, string> = {
  "application/pdf": "pdf",
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};
export const PDF_TYPES = "application/pdf";
export const IMAGE_TYPES = "image/png,image/jpeg,image/webp";

/** Extensión para guardar un archivo, o null si el tipo no se permite. */
export function fileExtension(mimeType: string) {
  return EXTENSIONS[mimeType] ?? null;
}

const UUID = "[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}";
const FILE_PATH = new RegExp(`^(${UUID})/${UUID}\\.(pdf|png|jpg|webp)$`);

/** Lee una ruta {unidad}/{archivo}.{ext}; null si no tiene esa forma. */
export function parseFilePath(path: string) {
  const match = FILE_PATH.exec(path);
  return match ? { unitId: match[1], kind: match[2] === "pdf" ? ("pdf" as const) : ("image" as const) } : null;
}

/** Dirección dentro de Lumik que abre un archivo si la persona tiene permiso. */
export function fileUrl(path: string) {
  return `/archivos/${path}`;
}
