import type { Metadata } from "next";
import Link from "next/link";
import { ResetForm } from "@/components/site/AuthForms";
import { getDict } from "@/lib/i18n-server";

export const metadata: Metadata = { title: "Nouveau mot de passe", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token = "" } = await searchParams;
  const { t } = await getDict();
  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight">{t.resetTitle}</h1>
      {token.length >= 20 ? (
        <>
          <p className="mt-2 mb-6 text-muted-foreground">{t.resetText}</p>
          <ResetForm token={token} />
        </>
      ) : (
        <p className="mt-4 rounded-xl bg-destructive/10 p-3 text-sm font-semibold text-destructive">
          {t.resetBad} <Link href="/compte/mot-de-passe-oublie" className="underline">{t.resetAskNew}</Link>
        </p>
      )}
    </div>
  );
}
