"use client";
import { useI18n } from "@/lib/i18n-client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  const { t } = useI18n();
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-xl font-bold">{t.errTitle}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{t.errText}</p>
      <button onClick={reset} className="mt-6 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground">{t.retry}</button>
    </div>
  );
}
