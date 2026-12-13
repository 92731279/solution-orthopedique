import { clearCustomerToken } from "@/lib/session";

// Jeton client refusé par l'API (expiré, ou signé avec un ancien secret) : on supprime le cookie puis on revient à la connexion.
// Sans cette étape, la page de connexion voit encore le cookie et renvoie vers /compte : boucle infinie.
export async function GET() {
  await clearCustomerToken();
  return new Response(null, { status: 307, headers: { Location: "/compte/connexion?expired=1" } });
}
