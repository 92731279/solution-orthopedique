import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { adminOrdersCsv, ApiError } from "@/lib/api";
import { COOKIE } from "@/lib/session";

/** Télécharge toutes les commandes en CSV, avec le jeton de l'administrateur connecté. */
export async function GET() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return NextResponse.json({ message: "Session expirée, reconnectez-vous." }, { status: 401 });
  try {
    return new NextResponse(await adminOrdersCsv(token), {
      headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="commandes-solution-orthopedique.csv"', "Cache-Control": "no-store" },
    });
  } catch (e) {
    if (e instanceof ApiError) return NextResponse.json({ message: e.message }, { status: e.status });
    return NextResponse.json({ message: "Service indisponible, réessayez." }, { status: 502 });
  }
}
