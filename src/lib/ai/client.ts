import "server-only";

// Único archivo que conoce al proveedor de IA: para cambiarlo, basta con cambiar esto.
// Nunca le mandes datos de alumnos.
const MODEL = "@cf/openai/gpt-oss-120b";

export class AiError extends Error {}

export function isAiConfigured() {
  return Boolean(process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_API_TOKEN);
}

/** Le pide algo a la IA y devuelve el objeto JSON de su respuesta. */
export async function askForJson(instructions: string, request: string): Promise<unknown> {
  if (!isAiConfigured()) throw new AiError("Falta configurar la IA en Vercel (ver docs/SUPABASE.md, paso 7).");

  let response: Response;
  try {
    response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/v1/chat/completions`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: MODEL,
          max_tokens: 8000,
          messages: [
            { role: "system", content: instructions },
            { role: "user", content: request },
          ],
        }),
        signal: AbortSignal.timeout(100_000),
      },
    );
  } catch {
    throw new AiError("La IA no respondió a tiempo. Intenta de nuevo.");
  }

  if (!response.ok) {
    console.error("Error de la IA", response.status, (await response.text()).slice(0, 500));
    if (response.status === 401 || response.status === 403) {
      throw new AiError("Cloudflare no aceptó la clave. Revisa las dos variables en Vercel.");
    }
    if (response.status === 429) {
      throw new AiError("Se alcanzó el límite de la IA. Espera un momento; si sigue igual, se acabó el cupo gratis de hoy.");
    }
    throw new AiError("La IA tuvo un problema. Intenta de nuevo.");
  }

  const data = (await response.json().catch(() => null)) as {
    choices?: { message?: { content?: string | null } }[];
  } | null;
  const content = data?.choices?.[0]?.message?.content ?? "";
  // A veces agrega texto o ``` alrededor del JSON.
  try {
    return JSON.parse(content.slice(content.indexOf("{"), content.lastIndexOf("}") + 1));
  } catch {
    console.error("La IA no devolvió JSON", content.slice(0, 500));
    throw new AiError("La IA respondió algo que no pudimos leer. Intenta de nuevo.");
  }
}
