"use client";

import { useState } from "react";

export function CopyCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="rounded-full bg-night-100 px-4 py-2 text-sm font-semibold text-night-700 transition hover:bg-night-200"
    >
      {copied ? "¡Copiado!" : "Copiar"}
    </button>
  );
}
