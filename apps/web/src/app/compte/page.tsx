import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LogOut, PackageSearch } from "lucide-react";
import { AddressBook, PasswordForm, ProfileForm } from "@/components/site/AccountForms";
import { ApiError, customerMe, customerOrders } from "@/lib/api";
import { formatTND, statusText } from "@/lib/format";
import { dateLocale, fmt } from "@/lib/i18n";
import { getDict } from "@/lib/i18n-server";
import { clearCustomerToken, requireCustomerToken } from "@/lib/session";
import { logoutAction } from "./actions";

export const metadata: Metadata = { title: "Mon compte", robots: { index: false, follow: false } };

export default async function AccountPage() {
  const token = await requireCustomerToken();
  const { t, lang } = await getDict();
  const [me, orders] = await Promise.all([customerMe(token), customerOrders(token)]).catch(async (e) => {
    // Jeton expiré ou compte supprimé : retour à la connexion (le cookie est retiré par l'action de déconnexion côté formulaire).
    if (e instanceof ApiError && e.status === 401) redirect("/compte/session-expiree");
    throw e;
  });
  const card = "rounded-2xl border border-border bg-card p-6";
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-xs font-bold uppercase tracking-wider text-accent">{t.myAccount}</p><h1 className="text-3xl font-extrabold tracking-tight">{fmt(t.helloName, { name: me.firstName })}</h1></div>
        <form action={logoutAction}><button className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-bold hover:border-destructive hover:text-destructive"><LogOut className="size-4" />{t.logout}</button></form>
      </div>

      <section className={`${card} mt-8`}>
        <h2 className="font-extrabold">{t.myOrders}</h2>
        {orders.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">{t.noOrders} <Link href="/produits" className="font-bold text-primary">{t.exploreCatalogue}</Link></p> : (
          <ul className="mt-4 divide-y divide-border">
            {orders.map((o) => (
              <li key={o.number}>
                <Link href={`/confirmation/${o.number}`} className="flex flex-wrap items-center gap-3 py-3 text-sm hover:text-primary">
                  <span className="font-bold" dir="ltr">{o.number}</span>
                  <span className="text-muted-foreground">{new Date(o.createdAt).toLocaleDateString(dateLocale[lang])}</span>
                  <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-bold">{statusText(t, o.status)}</span>
                  <span className="ms-auto font-extrabold text-primary">{formatTND(o.total)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-xs text-muted-foreground">{t.ordersNote}</p>
      </section>

      <section className={`${card} mt-6`}><h2 className="mb-4 font-extrabold">{t.myInfo}</h2><ProfileForm me={me} /></section>
      <section className={`${card} mt-6`}><h2 className="mb-4 font-extrabold">{t.myAddresses}</h2><AddressBook addresses={me.addresses} /></section>
      <section className={`${card} mt-6`}><h2 className="mb-4 font-extrabold">{t.passwordTitle}</h2><PasswordForm /></section>
    </div>
  );
}
