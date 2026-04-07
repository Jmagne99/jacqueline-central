import { NextResponse } from "next/server";
import { purgeAllOrders } from "@/lib/purge-orders";

/**
 * Llamada programada (p. ej. Vercel Cron) con header Authorization: Bearer CRON_SECRET
 * o query ?secret= para entornos sin headers personalizados.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "CRON_SECRET no configurado" },
      { status: 500 },
    );
  }

  const auth = request.headers.get("authorization");
  const bearer = auth?.startsWith("Bearer ") ? auth.slice(7) : null;
  const q = new URL(request.url).searchParams.get("secret");
  if (bearer !== secret && q !== secret) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const n = await purgeAllOrders();
  return NextResponse.json({ ok: true, deleted: n });
}

export async function POST(request: Request) {
  return GET(request);
}
