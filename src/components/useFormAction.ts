"use client";

import { startTransition, useActionState, useEffect, useRef, type FormEvent } from "react";

type State = { error?: string; ok?: boolean };

/**
 * Como useActionState, pero el formulario conserva lo escrito si hay un error
 * (React lo vacía solo cuando se usa `action={...}`) y se limpia al guardar bien.
 * `prepare` permite ajustar los datos antes de enviarlos.
 */
export function useFormAction<S extends State>(
  serverAction: (prev: S, formData: FormData) => Promise<S>,
  prepare?: (formData: FormData) => void,
) {
  const [state, action, pending] = useActionState(
    serverAction as (prev: Awaited<S>, formData: FormData) => Promise<S>,
    {} as Awaited<S>,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    prepare?.(formData);
    startTransition(() => action(formData));
  }

  return { state, pending, formRef, onSubmit };
}
