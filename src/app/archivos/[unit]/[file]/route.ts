import { NextResponse } from "next/server";
import { FILES_BUCKET, parseFilePath } from "@/lib/files";
import { createClient } from "@/lib/supabase/server";

/** Abre un archivo con un enlace temporal. Supabase revisa si la persona puede verlo. */
export async function GET(_request: Request, { params }: RouteContext<"/archivos/[unit]/[file]">) {
  const { unit, file } = await params;
  const path = `${unit}/${file}`;
  if (!parseFilePath(path)) return new NextResponse("Archivo no encontrado", { status: 404 });

  const supabase = await createClient();
  const { data } = await supabase.storage.from(FILES_BUCKET).createSignedUrl(path, 60 * 60);
  if (!data) return new NextResponse("Archivo no encontrado", { status: 404 });

  return NextResponse.redirect(data.signedUrl, { headers: { "Cache-Control": "private, no-store" } });
}
