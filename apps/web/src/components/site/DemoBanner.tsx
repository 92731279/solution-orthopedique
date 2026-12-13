import { site } from "@/lib/site";
import { getDict } from "@/lib/i18n-server";

export async function DemoBanner() {
  if (!site.demo) return null;
  const { t } = await getDict();
  return (
    <div role="note" className="bg-coral px-4 py-2 text-center text-xs font-semibold text-coral-foreground">
      {t.demoBanner}
    </div>
  );
}
