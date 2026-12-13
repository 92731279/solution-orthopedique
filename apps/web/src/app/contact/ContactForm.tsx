"use client";
import { Loader2 } from "lucide-react";
import { useActionState } from "react";
import { submitContact, type ContactState } from "@/app/actions";
import { useI18n } from "@/lib/i18n-client";

const field = "mt-1.5 w-full rounded-xl border border-input bg-card px-4 text-sm outline-hidden focus:border-ring focus:ring-3 focus:ring-ring/20";

export function ContactForm({ defaultSubject = "", defaultMessage = "" }: { defaultSubject?: string; defaultMessage?: string }) {
  const { t } = useI18n();
  const [state, action, pending] = useActionState<ContactState, FormData>(submitContact, {});
  const v = state.values ?? {};
  if (state.ok) return <p role="status" className="rounded-2xl bg-secondary p-6 font-semibold">{t.contactThanks}</p>;
  return (
    <form action={action} className="space-y-4">
      <div className="hidden" aria-hidden="true"><label>Site web<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold">{t.nameLabel}<input name="name" defaultValue={v.name} required maxLength={80} autoComplete="name" className={`${field} h-11`} /></label>
        <label className="text-sm font-semibold">{t.email}<input name="email" type="email" defaultValue={v.email} required maxLength={120} autoComplete="email" className={`${field} h-11`} /></label>
      </div>
      <label className="block text-sm font-semibold">{t.subjectLabel}<input name="subject" defaultValue={v.subject ?? defaultSubject} required maxLength={120} className={`${field} h-11`} /></label>
      <label className="block text-sm font-semibold">{t.messageLabel}<textarea name="message" defaultValue={v.message ?? defaultMessage} required minLength={10} maxLength={3000} rows={6} className={`${field} py-3`} /></label>
      {state.error && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm font-semibold text-destructive">{state.error}</p>}
      <button type="submit" disabled={pending} className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3 font-bold text-primary-foreground shadow-soft hover:bg-primary/90 disabled:opacity-60">
        {pending && <Loader2 className="size-4 animate-spin" />}{t.sendBtn}
      </button>
    </form>
  );
}
