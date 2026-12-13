import type { Metadata } from "next";
import { LegalPage } from "@/components/site/LegalPage";
import { getSettings } from "@/lib/api";
import { formatTND } from "@/lib/format";
import { site } from "@/lib/site";
import { fmt } from "@/lib/i18n";
import { getDict } from "@/lib/i18n-server";

export const metadata: Metadata = { title: "Livraison et retrait" };

export default async function Page() {
  const { t } = await getDict();
  const s = await getSettings().catch(() => ({ deliveryFee: 8, freeDeliveryFrom: 300 }));
  return (
    <LegalPage title={t.delivTitle}>
      <h2>{t.delivHome}</h2>
      <ul>
        <li>{t.delivTime}</li>
        <li>{fmt(t.delivFee, { fee: formatTND(s.deliveryFee), free: formatTND(s.freeDeliveryFrom) })}</li>
        <li>{t.delivCash}</li>
      </ul>
      <h2>{t.delivPickup}</h2>
      <p>{fmt(t.delivPickupText, { label: site.pickupLabel })}</p>
      <h2>{t.delivReceive}</h2>
      <p>{fmt(t.delivReceiveText, { email: site.email, phone: site.phone })}</p>
    </LegalPage>
  );
}
