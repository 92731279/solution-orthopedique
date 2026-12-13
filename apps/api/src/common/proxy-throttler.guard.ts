import { Injectable } from "@nestjs/common";
import { ThrottlerGuard } from "@nestjs/throttler";
import { timingSafeEqual } from "node:crypto";

const same = (a: unknown, b: string) => {
  if (typeof a !== "string") return false;
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

/**
 * Le site (Next.js) appelle l'API depuis ses serveurs : sans précaution, TOUS les visiteurs auraient la même adresse IP
 * aux yeux de l'API et partageraient la même limite (5 connexions par minute pour tout le monde !).
 * Le site transmet donc l'IP réelle du visiteur, mais l'API ne la croit que si la requête porte la clé secrète
 * INTERNAL_API_KEY ; sinon (appel direct d'un tiers) on garde l'IP de la connexion, qui ne peut pas être falsifiée.
 */
@Injectable()
export class ProxyAwareThrottlerGuard extends ThrottlerGuard {
  protected async getTracker(req: Record<string, any>): Promise<string> {
    const key = process.env.INTERNAL_API_KEY;
    if (key && same(req.headers?.["x-internal-key"], key)) {
      const ip = String(req.headers["x-client-ip"] ?? "").split(",")[0].trim();
      if (ip && ip.length <= 45) return ip;
    }
    return req.ip;
  }
}
