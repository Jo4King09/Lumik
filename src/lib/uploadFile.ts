import { FILES_BUCKET, MAX_FILE_BYTES, fileExtension } from "@/lib/files";
import { createClient } from "@/lib/supabase/client";

/**
 * Sube el archivo del formulario directo a Supabase (Vercel no acepta envíos
 * grandes) y lo reemplaza por su ruta y nombre. Devuelve un mensaje si falla.
 */
export async function uploadFile(formData: FormData): Promise<string | void> {
  const file = formData.get("file");
  formData.delete("file");
  if (!(file instanceof File) || file.size === 0) return;

  const extension = fileExtension(file.type);
  if (!extension) return "Ese archivo no se puede subir. Usa un PDF o una imagen JPG, PNG o WebP.";
  if (file.size > MAX_FILE_BYTES) {
    return "El archivo pesa más de 50 MB. Divide el PDF y sube solo los capítulos que vas a usar.";
  }

  const path = `${formData.get("unit_id")}/${crypto.randomUUID()}.${extension}`;
  const { error } = await createClient().storage.from(FILES_BUCKET).upload(path, file, { contentType: file.type });
  if (error) return "No pudimos subir el archivo. Revisa tu conexión e intenta de nuevo.";

  formData.set("file_path", path);
  formData.set("file_name", file.name.slice(-200));
}
