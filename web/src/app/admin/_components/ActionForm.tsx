"use client";

import { useActionState, type ReactNode } from "react";
import type { ActionState } from "../actions";

/** Formulier dat een server action aanroept en het resultaat eronder toont. */
export function ActionForm({
  action,
  children,
  submitLabel,
  className = "",
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  children?: ReactNode;
  submitLabel: string;
  className?: string;
}) {
  const [state, formAction, pending] = useActionState(action, { ok: true, message: "" });
  return (
    <form action={formAction} className={className}>
      {children}
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-pine px-3 py-1.5 text-sm font-semibold text-white hover:bg-pine-deep disabled:opacity-50"
      >
        {pending ? "Bezig…" : submitLabel}
      </button>
      {state.message ? (
        <p role="status" className={`mt-2 text-sm ${state.ok ? "text-pine" : "text-co"}`}>
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
