import { MessageCircle } from "lucide-react";
import { whatsappLink } from "@/lib/whatsapp";
import { site } from "@/lib/site";
import { getDict } from "@/lib/i18n-server";

/** Bouton flottant : ouvre WhatsApp avec un message prérempli. Lien simple, aucun script tiers. */
export async function WhatsAppButton() {
  const { t } = await getDict();
  return (
    <a
      href={whatsappLink(`Bonjour ${site.name}, j'ai une question sur vos produits.`)}
      target="_blank" rel="noopener noreferrer" aria-label={t.waAria}
      className="fixed bottom-5 end-5 z-40 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-bold text-white shadow-soft transition hover:brightness-95"
    >
      <MessageCircle className="size-5" /><span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
