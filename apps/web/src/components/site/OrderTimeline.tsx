import { Check, ClipboardCheck, PackageCheck, Truck, XCircle, type LucideIcon } from "lucide-react";
import { dateLocale } from "@/lib/i18n";
import { getDict } from "@/lib/i18n-server";
import type { Fulfillment, OrderStatus } from "@/lib/types";


/** Ajoute des jours ouvrables (hors dimanche, jour de fermeture de la boutique). */
function addBusinessDays(from: Date, days: number) {
  const d = new Date(from);
  while (days > 0) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0) days--; }
  return d;
}

export async function OrderTimeline({ status, fulfillment, createdAt }: { status: OrderStatus; fulfillment: Fulfillment; createdAt: string }) {
  const { t, lang } = await getDict();
  const fmtDate = (d: Date) => d.toLocaleDateString(dateLocale[lang], { weekday: "long", day: "numeric", month: "long" });
  if (status === "CANCELLED")
    return <p role="status" className="mt-8 flex items-center justify-center gap-2 rounded-2xl bg-destructive/10 p-4 text-sm font-semibold text-destructive"><XCircle className="size-5" />{t.cancelledNote}</p>;

  const pickup = fulfillment === "PICKUP";
  const steps: [LucideIcon, string, string][] = [
    [ClipboardCheck, t.tlReceived, t.tlReceivedD],
    [PackageCheck, t.tlPrep, t.tlPrepD],
    [pickup ? PackageCheck : Truck, pickup ? t.tlReady : t.tlDelivered, pickup ? t.tlReadyD : t.tlDeliveredD],
  ];
  const current = status === "DELIVERED" ? 2 : status === "PREPARING" ? 1 : 0;
  const created = new Date(createdAt);

  return (
    <section aria-label={t.trackTitle} className="mt-10 rounded-2xl border border-border bg-card p-6">
      <h2 className="font-extrabold">{t.trackTitle}</h2>
      <ol className="mt-6 grid gap-6 sm:grid-cols-3">
        {steps.map(([Icon, title, text], i) => {
          const done = i < current || status === "DELIVERED";
          const active = i === current && status !== "DELIVERED";
          return (
            <li key={title} aria-current={active ? "step" : undefined} className="relative flex gap-3 sm:block sm:text-center">
              <span className={`grid size-11 shrink-0 place-items-center rounded-full border-2 sm:mx-auto ${done ? "border-accent bg-accent text-accent-foreground" : active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-muted text-muted-foreground"}`}>
                {done ? <Check className="size-5" /> : <Icon className="size-5" />}
              </span>
              <div className="sm:mt-3"><p className={`text-sm font-bold ${!done && !active ? "text-muted-foreground" : ""}`}>{title}</p><p className="text-xs text-muted-foreground">{text}</p></div>
            </li>
          );
        })}
      </ol>
      {status !== "DELIVERED" && !pickup && (
        <p className="mt-6 rounded-xl bg-secondary p-3 text-center text-sm">
          {t.estA}<strong>{fmtDate(addBusinessDays(created, 1))}</strong>{t.estB}<strong>{fmtDate(addBusinessDays(created, 3))}</strong>{t.estC}
        </p>
      )}
    </section>
  );
}
