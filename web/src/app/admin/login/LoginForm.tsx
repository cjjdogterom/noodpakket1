"use client";

import { useActionState } from "react";
import { Lock } from "lucide-react";
import { login, type LoginState } from "./actions";

export function LoginForm({ terug }: { terug?: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="mt-6 space-y-4">
      <input type="hidden" name="terug" value={terug ?? "/admin"} />
      {/* Verborgen gebruikersnaamveld: alleen zodat wachtwoordmanagers het wachtwoord netjes opslaan. */}
      <input type="text" name="username" autoComplete="username" value="admin" readOnly hidden />
      <label className="block">
        <span className="text-sm font-semibold">Wachtwoord</span>
        <input
          type="password"
          name="wachtwoord"
          required
          autoFocus
          autoComplete="current-password"
          aria-invalid={state.error ? true : undefined}
          aria-describedby={state.error ? "login-fout" : undefined}
          className="mt-1.5 w-full rounded-lg border-2 border-line bg-white px-3.5 py-2.5 text-base focus:border-pine focus:outline-none aria-[invalid=true]:border-co"
        />
      </label>
      {state.error ? (
        <p id="login-fout" role="alert" className="rounded-lg bg-co-soft px-3 py-2 text-sm text-co">
          {state.error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-pine px-5 py-3 font-bold text-white hover:bg-pine-deep disabled:opacity-60"
      >
        <Lock className="size-4" aria-hidden="true" />
        {pending ? "Bezig…" : "Inloggen"}
      </button>
    </form>
  );
}
