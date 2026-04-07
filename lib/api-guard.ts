import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth-cookies";

export async function requireAuth() {
  const session = await getSession();
  if (!session?.email) {
    return { session: null, error: NextResponse.json({ error: "No autorizado" }, { status: 401 }) };
  }
  return { session, error: null as null };
}

export async function requireEncargado() {
  const { session, error } = await requireAuth();
  if (error) return { session: null, error };
  if (session!.panel !== "encargado") {
    return {
      session: null,
      error: NextResponse.json(
        { error: "Solo el panel de encargado puede modificar pedidos" },
        { status: 403 },
      ),
    };
  }
  return { session, error: null as null };
}
