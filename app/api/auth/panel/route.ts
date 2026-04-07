import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth-cookies";
import { SESSION_COOKIE, signSession, type Panel } from "@/lib/session";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session?.email) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  let body: { panel?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const panel = body.panel as Panel | undefined;
  if (panel !== "cocina" && panel !== "encargado") {
    return NextResponse.json({ error: "Panel inválido" }, { status: 400 });
  }

  const token = await signSession({ email: session.email, panel });
  const res = NextResponse.json({ ok: true, panel });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}
