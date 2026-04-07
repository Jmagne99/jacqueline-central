import { NextResponse } from "next/server";
import {
  eventoToApiOrder,
  horaToPgTime,
  telefonoToNumeric,
  type EventoRow,
} from "@/lib/eventos";
import { OrderStatus, parseEstadoFromBody } from "@/lib/order-status";
import { getSupabase } from "@/lib/supabase/server";
import { requireEncargado } from "@/lib/api-guard";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, ctx: RouteContext) {
  const { error } = await requireEncargado();
  if (error) return error;

  const { id: idParam } = await ctx.params;
  const id = Number.parseInt(idParam, 10);
  if (!Number.isFinite(id)) {
    return NextResponse.json({ error: "ID inválido" }, { status: 400 });
  }

  let body: {
    customerName?: string;
    phone?: string;
    orderDate?: string;
    orderTime?: string;
    content?: string;
    status?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const sb = getSupabase();
  const { data: existing, error: findErr } = await sb
    .from("eventos")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (findErr || !existing) {
    return NextResponse.json({ error: "No encontrado" }, { status: 404 });
  }

  const patch: Record<string, unknown> = {};

  if (body.customerName !== undefined)
    patch.nombre = body.customerName.trim();
  if (body.phone !== undefined) {
    const t = telefonoToNumeric(body.phone.trim());
    patch.telefono = t;
  }
  if (body.orderDate !== undefined) patch.fecha = body.orderDate.trim();
  if (body.orderTime !== undefined) {
    const ht = horaToPgTime(body.orderTime.trim());
    patch.hora = ht;
  }
  if (body.content !== undefined) patch.descripcion = body.content.trim();
  if (body.status !== undefined) {
    const p = parseEstadoFromBody(body.status);
    if (!p) {
      return NextResponse.json({ error: "Estado inválido" }, { status: 400 });
    }
    patch.estado = p;
  }

  const { data, error: upErr } = await sb
    .from("eventos")
    .update(patch)
    .eq("id", id)
    .select()
    .single();

  if (upErr || !data) {
    console.error(upErr);
    return NextResponse.json(
      { error: upErr?.message ?? "Error al actualizar" },
      { status: 500 },
    );
  }

  return NextResponse.json(eventoToApiOrder(data as EventoRow));
}

export async function DELETE(_request: Request, ctx: RouteContext) {
  const { error } = await requireEncargado();
  if (error) return error;

  const { id: idParam } = await ctx.params;
  const id = Number.parseInt(idParam, 10);
  if (!Number.isFinite(id)) {
    return NextResponse.json({ error: "ID inválido" }, { status: 400 });
  }

  const sb = getSupabase();
  const { data: deleted, error: delErr } = await sb
    .from("eventos")
    .delete()
    .eq("id", id)
    .select("id");

  if (delErr) {
    console.error(delErr);
    return NextResponse.json({ error: "Error al eliminar" }, { status: 500 });
  }
  if (!deleted?.length) {
    return NextResponse.json({ error: "No encontrado" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
