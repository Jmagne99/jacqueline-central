import { NextResponse } from "next/server";
import {
  eventoToApiOrder,
  horaToPgTime,
  telefonoToNumeric,
  type EventoRow,
} from "@/lib/eventos";
import {
  OrderStatus,
  parseEstadoFromBody,
  type OrderStatus as EstadoPedido,
} from "@/lib/order-status";
import { fetchEventosOrdered, getSupabase } from "@/lib/supabase/server";
import { requireAuth, requireEncargado } from "@/lib/api-guard";

export async function GET() {
  const { session, error } = await requireAuth();
  if (error) return error;

  void session;
  try {
    const rows = await fetchEventosOrdered();
    return NextResponse.json(rows.map(eventoToApiOrder));
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "No se pudieron cargar los pedidos" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const { error } = await requireEncargado();
  if (error) return error;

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

  const { customerName, phone, orderDate, orderTime, content, status } = body;
  if (!customerName?.trim() || !phone?.trim() || !content?.trim()) {
    return NextResponse.json(
      { error: "Nombre, teléfono y pedido son obligatorios" },
      { status: 400 },
    );
  }

  const now = new Date();
  const dateStr =
    orderDate?.trim() ||
    now.toLocaleDateString("es-AR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  const timeStr =
    orderTime?.trim() ||
    now.toLocaleTimeString("es-AR", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });

  let estado: EstadoPedido = OrderStatus.confirmado;
  if (status) {
    const p = parseEstadoFromBody(status);
    if (p) estado = p;
  }

  const tel = telefonoToNumeric(phone.trim());
  const horaPg = horaToPgTime(timeStr);

  const sb = getSupabase();
  const { data, error: insErr } = await sb
    .from("eventos")
    .insert({
      nombre: customerName.trim(),
      descripcion: content.trim(),
      telefono: tel,
      fecha: dateStr,
      hora: horaPg,
      estado,
    })
    .select()
    .single();

  if (insErr) {
    console.error(insErr);
    return NextResponse.json(
      { error: insErr.message ?? "Error al crear pedido" },
      { status: 500 },
    );
  }

  return NextResponse.json(eventoToApiOrder(data as EventoRow));
}
