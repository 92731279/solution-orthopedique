import type { Metadata } from "next";
import { ForgotForm } from "@/components/site/AuthForms";
import { getDict } from "@/lib/i18n-server";

export const metadata: Metadata = { title: "Mot de passe oublié", robots: { index: false, follow: false } };

export default async function Page() {
  const { t } = await getDict();
  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight">{t.forgotTitle}</h1>
      <p className="mt-2 mb-6 text-muted-foreground">{t.forgotText}</p>
      <ForgotForm />
    </div>
  );
}
