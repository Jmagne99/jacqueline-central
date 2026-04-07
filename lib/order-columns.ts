import { OrderStatus, type OrderStatus as OS } from "@/lib/order-status";

export const STATUS_ORDER: OS[] = [
  OrderStatus.confirmado,
  OrderStatus.preparacion,
  OrderStatus.terminado,
];

export const COLUMN_META: Record<
  OS,
  { label: string; headerClass: string; icon: "check" | "flame" | "checks" }
> = {
  [OrderStatus.confirmado]: {
    label: "CONFIRMADO",
    headerClass:
      "border-emerald-500/50 bg-emerald-500/10 text-emerald-400",
    icon: "check",
  },
  [OrderStatus.preparacion]: {
    label: "PREPARACIÓN",
    headerClass:
      "border-amber-500/50 bg-amber-500/10 text-amber-400",
    icon: "flame",
  },
  [OrderStatus.terminado]: {
    label: "TERMINADO",
    headerClass:
      "border-sky-500/50 bg-sky-500/10 text-sky-300",
    icon: "checks",
  },
};

export function neighborStatus(current: OS, dir: -1 | 1): OS | null {
  const i = STATUS_ORDER.indexOf(current);
  const j = i + dir;
  if (j < 0 || j >= STATUS_ORDER.length) return null;
  return STATUS_ORDER[j]!;
}
