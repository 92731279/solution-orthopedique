import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { adminUpload, ApiError } from "@/lib/api";
import { COOKIE } from "@/lib/session";

/** Receives an image from the admin forms and forwards it to the API with the admin's token. */
export async function POST(req: Request) {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return NextResponse.json({ message: "Session expirée, reconnectez-vous." }, { status: 401 });

  const file = (await req.formData()).get("file");
  if (!(file instanceof File)) return NextResponse.json({ message: "Aucun fichier reçu" }, { status: 400 });

  try {
    return NextResponse.json(await adminUpload(token, file));
  } catch (e) {
    if (e instanceof ApiError) return NextResponse.json({ message: e.message }, { status: e.status });
    return NextResponse.json({ message: "Service indisponible, réessayez." }, { status: 502 });
  }
}
