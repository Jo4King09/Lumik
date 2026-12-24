"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent } from "react";

type State = { error?: string; ok?: boolean };

type Prepare = (formData: FormData) => string | void | Promise<string | void>;

/**
 * Como useActionState, pero el formulario conserva lo escrito si hay un error
 * (React lo vacía solo cuando se usa `action={...}`) y se limpia al guardar bien.
 * `prepare` ajusta los datos antes de enviarlos y puede devolver un mensaje de error
 * para no enviarlos; `reset: false` deja lo escrito al guardar.
 */
export function useFormAction<S extends State>(
  serverAction: (prev: S, formData: FormData) => Promise<S>,
  { prepare, reset = true }: { prepare?: Prepare; reset?: boolean } = {},
) {
  const [state, action, pending] = useActionState(
    serverAction as (prev: Awaited<S>, formData: FormData) => Promise<S>,
    {} as Awaited<S>,
  );
  const [preparing, setPreparing] = useState(false);
  const [prepareError, setPrepareError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok && reset) formRef.current?.reset();
  }, [state, reset]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget, (event.nativeEvent as SubmitEvent).submitter);
    setPrepareError(null);
    if (prepare) {
      setPreparing(true);
      let problem: string | void;
      try {
        problem = await prepare(formData);
      } catch {
        problem = "Algo falló. Revisa tu conexión e intenta de nuevo.";
      }
      setPreparing(false);
      if (problem) return setPrepareError(problem);
    }
    startTransition(() => action(formData));
  }

  return {
    state: prepareError ? { ...state, ok: false, error: prepareError } : state,
    pending: pending || preparing,
    formRef,
    onSubmit,
  };
}
