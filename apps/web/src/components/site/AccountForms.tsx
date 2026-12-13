"use client";
import { Loader2, MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { addAddressAction, changePasswordAction, deleteAddressAction, updateAddressAction, updateProfileAction, type Result } from "@/app/compte/actions";
import { GOVERNORATES } from "@/lib/governorates";
import { fmt } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n-client";
import type { Address, AddressInput, CustomerProfile } from "@/lib/types";

const input = "mt-1 h-10 w-full rounded-xl border border-input bg-card px-3 text-sm outline-hidden focus:border-ring";
const primary = "inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground disabled:opacity-60";
const report = (r: Result, ok: string) => (r.ok ? (toast.success(ok), true) : (toast.error(r.error), false));

export function ProfileForm({ me }: { me: CustomerProfile }) {
  const { t } = useI18n();
  const [pending, run] = useTransition();
  return (
    <form className="grid gap-3 sm:grid-cols-2" onSubmit={(e) => {
      e.preventDefault(); const f = new FormData(e.currentTarget); const g = (k: string) => String(f.get(k) ?? "").trim();
      run(async () => { report(await updateProfileAction({ firstName: g("firstName"), lastName: g("lastName"), phone: g("phone") }), t.profileUpdated); });
    }}>
      <label className="text-sm font-semibold">{t.firstName}<input name="firstName" defaultValue={me.firstName} required maxLength={60} className={input} /></label>
      <label className="text-sm font-semibold">{t.lastName}<input name="lastName" defaultValue={me.lastName} required maxLength={60} className={input} /></label>
      <label className="text-sm font-semibold">{t.phone}<input name="phone" type="tel" defaultValue={me.phone} required className={input} /></label>
      <label className="text-sm font-semibold">{t.email}<input value={me.email} disabled className={`${input} opacity-60`} /></label>
      <div><button disabled={pending} className={primary}>{pending && <Loader2 className="size-4 animate-spin" />}{t.save}</button></div>
    </form>
  );
}

export function PasswordForm() {
  const { t } = useI18n();
  const [pending, run] = useTransition();
  return (
    <form className="grid gap-3 sm:grid-cols-3" onSubmit={(e) => {
      e.preventDefault(); const form = e.currentTarget; const f = new FormData(form);
      if (f.get("next") !== f.get("confirm")) return toast.error(t.pwMismatch);
      run(async () => { if (report(await changePasswordAction(String(f.get("current")), String(f.get("next"))), t.pwChanged)) form.reset(); });
    }}>
      <label className="text-sm font-semibold">{t.currentPw}<input name="current" type="password" required autoComplete="current-password" className={input} /></label>
      <label className="text-sm font-semibold">{t.newPw}<input name="next" type="password" required minLength={8} autoComplete="new-password" className={input} /></label>
      <label className="text-sm font-semibold">{t.confirmShort}<input name="confirm" type="password" required minLength={8} autoComplete="new-password" className={input} /></label>
      <div className="sm:col-span-3"><button disabled={pending} className={primary}>{pending && <Loader2 className="size-4 animate-spin" />}{t.changePw}</button></div>
    </form>
  );
}

function AddressForm({ initial, onDone }: { initial?: Address; onDone: () => void }) {
  const { t } = useI18n();
  const [pending, run] = useTransition();
  return (
    <form className="grid gap-3 rounded-2xl border border-border bg-muted/30 p-4 sm:grid-cols-2" onSubmit={(e) => {
      e.preventDefault(); const f = new FormData(e.currentTarget); const g = (k: string) => String(f.get(k) ?? "").trim();
      const a: AddressInput = { label: g("label"), governorate: g("governorate"), city: g("city"), address: g("address"), postalCode: g("postalCode"), isDefault: f.get("isDefault") === "on" };
      run(async () => { if (report(initial ? await updateAddressAction(initial.id, a) : await addAddressAction(a), t.addressSaved)) onDone(); });
    }}>
      <label className="text-sm font-semibold">{t.addressName}<input name="label" defaultValue={initial?.label} required maxLength={40} placeholder={t.addressPlaceholder} className={input} /></label>
      <label className="text-sm font-semibold">{t.governorate}
        <select name="governorate" defaultValue={initial?.governorate ?? "Tunis"} className={input}>{GOVERNORATES.map((g) => <option key={g}>{g}</option>)}</select></label>
      <label className="text-sm font-semibold">{t.cityDelegation}<input name="city" defaultValue={initial?.city} required maxLength={80} className={input} /></label>
      <label className="text-sm font-semibold">{t.postalCode}<input name="postalCode" defaultValue={initial?.postalCode} required pattern="\d{4}" maxLength={4} inputMode="numeric" className={input} /></label>
      <label className="text-sm font-semibold sm:col-span-2">{t.address}<input name="address" defaultValue={initial?.address} required minLength={3} maxLength={200} className={input} /></label>
      <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" name="isDefault" defaultChecked={initial?.isDefault} className="size-4 accent-[var(--color-primary)]" />{t.makeDefault}</label>
      <div className="flex gap-2 sm:col-span-2"><button disabled={pending} className={primary}>{pending && <Loader2 className="size-4 animate-spin" />}{t.save}</button><button type="button" onClick={onDone} className="h-10 rounded-full border border-border px-5 text-sm font-bold">{t.cancel}</button></div>
    </form>
  );
}

export function AddressBook({ addresses }: { addresses: Address[] }) {
  const { t } = useI18n();
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const [pending, run] = useTransition();
  return (
    <div className="space-y-3">
      {addresses.length === 0 && editing !== "new" && <p className="text-sm text-muted-foreground">{t.noAddress}</p>}
      {addresses.map((a) => editing === a.id ? <AddressForm key={a.id} initial={a} onDone={() => setEditing(null)} /> : (
        <div key={a.id} className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4 text-sm">
          <MapPin className="mt-0.5 size-4 shrink-0 text-accent" />
          <div className="min-w-0 flex-1"><p className="font-bold">{a.label} {a.isDefault && <span className="ms-1 rounded-full bg-secondary px-2 py-0.5 text-xs">{t.defaultBadge}</span>}</p><p className="text-muted-foreground">{a.address}, {a.postalCode} {a.city} ({a.governorate})</p></div>
          <button aria-label={fmt(t.editAddr, { name: a.label })} onClick={() => setEditing(a.id)} className="text-muted-foreground hover:text-primary"><Pencil className="size-4" /></button>
          <button aria-label={fmt(t.deleteAddr, { name: a.label })} disabled={pending} onClick={() => confirm(t.deleteConfirm) && run(async () => { report(await deleteAddressAction(a.id), t.addressDeleted); })} className="text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></button>
        </div>
      ))}
      {editing === "new" ? <AddressForm onDone={() => setEditing(null)} /> : <button onClick={() => setEditing("new")} className="inline-flex items-center gap-2 text-sm font-bold text-primary"><Plus className="size-4" />{t.addAddress}</button>}
    </div>
  );
}
