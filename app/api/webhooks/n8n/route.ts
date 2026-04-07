import { NextResponse } from "next/server";
import {
  eventoToApiOrder,
  horaToPgTime,
  telefonoToNumeric,
  type EventoRow,
} from "@/lib/eventos";
import { normalizeEstado } from "@/lib/order-status";
import { getSupabase } from "@/lib/supabase/server";

/**
 * Webhook para n8n: cada POST crea una fila en `eventos`.
 * Seguridad: header `Authorization: Bearer <N8N_WEBHOOK_SECRET>` o `x-webhook-secret`.
 */
export async function POST(request: Request) {
  const secret = process.env.N8N_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "N8N_WEBHOOK_SECRET no configurado" },
      { status: 500 },
    );
  }

  const auth = request.headers.get("authorization");
  const bearer = auth?.startsWith("Bearer ") ? auth.slice(7) : null;
  const headerSecret = request.headers.get("x-webhook-secret");
  if (bearer !== secret && headerSecret !== secret) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const nombre =
    (body.nombre as string)?.trim() ||
    (body.name as string)?.trim() ||
    (body.cliente as string)?.trim();
  const descripcion =
    (body.descripcion as string)?.trim() ||
    (body.pedido as string)?.trim() ||
    (body.content as string)?.trim() ||
    "";

  if (!nombre || !descripcion) {
    return NextResponse.json(
      { error: "Faltan nombre y descripción del pedido" },
      { status: 400 },
    );
  }

  const fechaRaw = body.fecha ?? body.date;
  const horaRaw = body.hora ?? body.time;
  const telefonoRaw = body.telefono ?? body.phone ?? body.tel;

  const fecha =
    typeof fechaRaw === "string"
      ? fechaRaw.trim()
      : fechaRaw != null
        ? String(fechaRaw)
        : null;

  let hora: string | null = null;
  if (typeof horaRaw === "string" && horaRaw.trim()) {
    hora = horaToPgTime(horaRaw.trim());
  }

  let telefono: number | null = null;
  if (telefonoRaw != null) {
    telefono = telefonoToNumeric(String(telefonoRaw));
  }

  const estado = normalizeEstado(
    typeof body.estado === "string" ? body.estado : "confirmado",
  );

  const sb = getSupabase();
  const { data, error } = await sb
    .from("eventos")
    .insert({
      nombre,
      descripcion,
      fecha,
      hora,
      telefono,
      estado,
    })
    .select()
    .single();

  if (error) {
    console.error(error);
    return NextResponse.json(
      { error: error.message ?? "Error al insertar" },
      { status: 500 },
    );
  }

  return NextResponse.json({
    ok: true,
    order: eventoToApiOrder(data as EventoRow),
  });
}
