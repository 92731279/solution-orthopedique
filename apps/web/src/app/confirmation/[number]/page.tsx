import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { getOrder } from "@/lib/api";
import { formatTND } from "@/lib/format";
import { site } from "@/lib/site";
import { fmt } from "@/lib/i18n";
import { getDict } from "@/lib/i18n-server";
import { OrderTimeline } from "@/components/site/OrderTimeline";
import { ClearCartOnMount } from "@/components/site/ClearCartOnMount";

export const metadata: Metadata = { title: "Commande confirmée", robots: { index: false, follow: false } };

export default async function ConfirmationPage({ params }: { params: Promise<{ number: string }> }) {
  const o = await getOrder((await params).number);
  if (!o) notFound();
  const pickup = o.fulfillment === "PICKUP";
  const { t } = await getDict();

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <ClearCartOnMount />
      <div className="text-center">
        <span className="mx-auto grid size-20 place-items-center rounded-full bg-secondary text-accent"><CheckCircle2 className="size-10" /></span>
        <h1 className="mt-6 text-3xl font-extrabold tracking-tight sm:text-4xl">{fmt(t.thanksOrder, { name: o.customer.name.split(" ")[0] })}</h1>
        <p className="mt-3 text-muted-foreground">{t.orderWord} <span className="font-bold text-foreground" dir="ltr">{o.number}</span> · {fmt(t.callNote, { phone: o.customer.phone, what: pickup ? t.whatPickup : t.whatDelivery })}</p>
      </div>
      <OrderTimeline status={o.status} fulfillment={o.fulfillment} createdAt={o.createdAt} />
      <div className="mt-8 rounded-2xl border border-border bg-card p-6">
        <h2 className="font-extrabold">{t.summary}</h2>
        <ul className="mt-4 divide-y divide-border">
          {o.items.map((i) => (
            <li key={i.name} className="flex items-center justify-between gap-3 py-3 text-sm"><span className="truncate">{i.quantity} × {i.name}</span><span className="font-semibold">{formatTND(i.unitPrice * i.quantity)}</span></li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-muted-foreground">{t.subtotal}</dt><dd>{formatTND(o.subtotal)}</dd></div>
          {o.discount > 0 && <div className="flex justify-between text-accent"><dt>{fmt(t.codeLine, { code: o.promoCode ?? "" })}</dt><dd>-{formatTND(o.discount)}</dd></div>}
          <div className="flex justify-between"><dt className="text-muted-foreground">{pickup ? t.pickupAgencyLabel : t.delivery}</dt><dd>{o.deliveryFee ? formatTND(o.deliveryFee) : t.free}</dd></div>
          <div className="flex justify-between pt-2 text-base"><dt className="font-bold">{t.totalToPay}</dt><dd className="font-extrabold text-primary">{formatTND(o.total)}</dd></div>
        </dl>
        <div className="mt-6 grid gap-4 rounded-xl bg-secondary p-4 text-sm sm:grid-cols-2">
          <div><p className="font-bold">{pickup ? t.pickupWord : t.deliveryAddress}</p><p className="text-muted-foreground">{pickup ? site.address : `${o.customer.address}, ${o.customer.postalCode} ${o.customer.city}`}</p></div>
          <div><p className="font-bold">{t.paymentLabel}</p><p className="text-muted-foreground">{t.payOnDelivery}</p></div>
        </div>
      </div>
      <div className="mt-8 text-center"><Link href="/" className="inline-flex rounded-full bg-primary px-7 py-3 font-bold text-primary-foreground">{t.backHome}</Link></div>
    </div>
  );
}
