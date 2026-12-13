import Link from "next/link";
import { CalendarDays } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import type { Announcement } from "@/lib/types";

const heading: Record<Lang, [string, string]> = {
  fr: ["Promos & événements", "À ne pas manquer chez Solution Orthopédique"],
  en: ["Promotions & events", "Don't miss out at Solution Orthopédique"],
  ar: ["عروض وفعاليات", "لا تفوّتوا عروضنا"],
};
const until: Record<Lang, string> = { fr: "Jusqu'au", en: "Until", ar: "حتى" };
const locale: Record<Lang, string> = { fr: "fr-FR", en: "en-GB", ar: "ar-TN" };

export function EventsSection({ items, lang }: { items: Announcement[]; lang: Lang }) {
  if (!items.length) return null;
  const [title, sub] = heading[lang];
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <h2 className="text-3xl font-extrabold tracking-tight">{title}</h2>
      <p className="mt-2 text-muted-foreground">{sub}</p>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((e) => (
          <article key={e.id} className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-soft">
            {e.endsAt && <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground"><CalendarDays className="size-3.5" />{until[lang]} {new Date(e.endsAt).toLocaleDateString(locale[lang], { day: "numeric", month: "long" })}</span>}
            <h3 className="mt-3 text-lg font-extrabold">{e.title}</h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{e.text}</p>
            {e.linkUrl && <Link href={e.linkUrl} {...(e.linkUrl.startsWith("https://") && { target: "_blank", rel: "noopener noreferrer" })} className="mt-4 text-sm font-bold text-primary hover:underline">{e.linkLabel || ({ fr: "En savoir plus", en: "Learn more", ar: "اعرف المزيد" } as const)[lang]} →</Link>}
          </article>
        ))}
      </div>
    </section>
  );
}
