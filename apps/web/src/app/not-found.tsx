import Link from "next/link";
import { getDict } from "@/lib/i18n-server";

export default async function NotFound() {
  const { t } = await getDict();
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-7xl font-extrabold text-primary">404</p>
      <h1 className="mt-4 text-xl font-bold">{t.notFoundTitle}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{t.notFoundText}</p>
      <Link href="/" className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground">{t.backHome}</Link>
    </div>
  );
}
