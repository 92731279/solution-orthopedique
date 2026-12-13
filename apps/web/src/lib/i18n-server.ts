import "server-only";
import { cookies } from "next/headers";
import { dictionaries, isLang, LANG_COOKIE, type Lang } from "./i18n";

/** Langue courante (cookie) côté serveur. Défaut : français. */
export async function getLang(): Promise<Lang> {
  const v = (await cookies()).get(LANG_COOKIE)?.value;
  return isLang(v) ? v : "fr";
}

/** Pour les composants serveur : const { t, lang } = await getDict(); */
export async function getDict() {
  const lang = await getLang();
  return { lang, t: dictionaries[lang] };
}
