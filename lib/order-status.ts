/** Estados alineados con la columna `estado` en Supabase (texto). */
export const OrderStatus = {
  confirmado: "confirmado",
  preparacion: "preparacion",
  terminado: "terminado",
} as const;

export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];

export function normalizeEstado(raw: string | null | undefined): OrderStatus {
  const s = (raw ?? "confirmado").toLowerCase().trim();
  if (s === "preparación" || s === "preparacion") return OrderStatus.preparacion;
  if (s === "terminado") return OrderStatus.terminado;
  if (s === "confirmado") return OrderStatus.confirmado;
  return OrderStatus.confirmado;
}

/** Acepta variantes en mayúsculas (API legacy) o minúsculas. */
export function parseEstadoFromBody(raw: string | undefined): OrderStatus | null {
  if (!raw) return null;
  const u = raw.toUpperCase();
  if (u === "CONFIRMADO" || raw === "confirmado") return OrderStatus.confirmado;
  if (u === "PREPARACION" || u === "PREPARACIÓN" || raw === "preparacion")
    return OrderStatus.preparacion;
  if (u === "TERMINADO" || raw === "terminado") return OrderStatus.terminado;
  return null;
}
