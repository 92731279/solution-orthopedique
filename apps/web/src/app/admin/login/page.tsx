"use client";
import { Loader2 } from "lucide-react";
import { useActionState } from "react";
import { loginAction, type LoginState } from "../actions";
import { Logo } from "@/components/site/Logo";

const field = "mt-1.5 h-11 w-full rounded-xl border border-input bg-card px-4 text-sm outline-hidden focus:border-ring focus:ring-3 focus:ring-ring/20";

export default function AdminLoginPage() {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, {});
  return (
    <div className="mx-auto max-w-md px-4 py-20">
      <div className="flex justify-center"><Logo /></div>
      <form action={action} className="mt-8 rounded-2xl border border-border bg-card p-6 shadow-soft">
        <h1 className="text-xl font-extrabold">Espace administrateur</h1>
        <label className="mt-5 block text-sm font-semibold">E-mail<input name="email" type="email" defaultValue={state.email} required autoComplete="username" className={field} /></label>
        <label className="mt-4 block text-sm font-semibold">Mot de passe<input name="password" type="password" required autoComplete="current-password" className={field} /></label>
        {state.error && <p role="alert" className="mt-4 rounded-xl bg-destructive/10 p-3 text-sm font-semibold text-destructive">{state.error}</p>}
        <button type="submit" disabled={pending} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3 font-bold text-primary-foreground disabled:opacity-60">
          {pending && <Loader2 className="size-4 animate-spin" />}Se connecter
        </button>
      </form>
    </div>
  );
}
