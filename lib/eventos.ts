import type { OrderStatus } from "@/lib/order-status";
import { normalizeEstado } from "@/lib/order-status";

/** Fila de `public.eventos` en Supabase. */
export type EventoRow = {
  id: number;
  nombre: string;
  descripcion: string;
  hora: string | null;
  fecha: string | null;
  telefono: number | string | null;
  estado: string | null;
};

/** Formato que consume el tablero (Kanban). */
export type ApiOrder = {
  id: string;
  customerName: string;
  phone: string;
  orderDate: string;
  orderTime: string;
  content: string;
  status: OrderStatus;
};

export function formatHora(hora: string | null | undefined): string {
  if (!hora) return "";
  const s = String(hora).trim();
  const m = s.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if (!m) return s;
  return `${m[1]!.padStart(2, "0")}:${m[2]}${m[3] != null ? `:${m[3]}` : ""}`;
}

export function horaToPgTime(input: string): string | null {
  const t = input.trim();
  if (!t) return null;
  const m = t.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (!m) return null;
  const h = m[1]!.padStart(2, "0");
  const min = m[2]!;
  const sec = m[3] ?? "00";
  return `${h}:${min}:${sec}`;
}

export function telefonoToNumeric(phone: string): number | null {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return null;
  const n = Number(digits);
  return Number.isFinite(n) ? n : null;
}

export function eventoToApiOrder(row: EventoRow): ApiOrder {
  return {
    id: String(row.id),
    customerName: row.nombre,
    content: row.descripcion,
    orderTime: formatHora(row.hora),
    orderDate: row.fecha?.trim() ?? "",
    phone: row.telefono != null ? String(row.telefono) : "",
    status: normalizeEstado(row.estado),
  };
}
