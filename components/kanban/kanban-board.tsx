"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  FileText,
  Flame,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Trash2,
  User,
} from "lucide-react";
import { OrderStatus } from "@/lib/order-status";
import { COLUMN_META, STATUS_ORDER, neighborStatus } from "@/lib/order-columns";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ApiOrder } from "@/lib/eventos";

export type OrderRow = ApiOrder;

type KanbanBoardProps = {
  readOnly: boolean;
  title: string;
  pollMs?: number;
};

const emptyForm = {
  customerName: "",
  phone: "",
  orderDate: "",
  orderTime: "",
  content: "",
};

export function KanbanBoard({
  readOnly,
  title,
  pollMs = 4000,
}: KanbanBoardProps) {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<OrderRow | null>(null);
  const [deleting, setDeleting] = useState<OrderRow | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/orders", { cache: "no-store" });
    if (!res.ok) return;
    const data = (await res.json()) as OrderRow[];
    setOrders(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const id = setInterval(() => void load(), pollMs);
    return () => clearInterval(id);
  }, [load, pollMs]);

  const byStatus = useMemo(() => {
    const map: Record<
      (typeof OrderStatus)[keyof typeof OrderStatus],
      OrderRow[]
    > = {
      [OrderStatus.confirmado]: [],
      [OrderStatus.preparacion]: [],
      [OrderStatus.terminado]: [],
    };
    for (const o of orders) {
      map[o.status].push(o);
    }
    return map;
  }, [orders]);

  const counts = useMemo(() => {
    return STATUS_ORDER.map((s) => byStatus[s].length);
  }, [byStatus]);

  function openCreate() {
    const now = new Date();
    setEditing(null);
    setForm({
      ...emptyForm,
      orderDate: now.toLocaleDateString("es-AR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }),
      orderTime: now.toLocaleTimeString("es-AR", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }),
    });
    setFormOpen(true);
  }

  function openEdit(o: OrderRow) {
    setEditing(o);
    setForm({
      customerName: o.customerName,
      phone: o.phone,
      orderDate: o.orderDate,
      orderTime: o.orderTime,
      content: o.content,
    });
    setFormOpen(true);
  }

  async function submitForm() {
    if (!form.customerName.trim() || !form.phone.trim() || !form.content.trim()) {
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        const res = await fetch(`/api/orders/${editing.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            customerName: form.customerName,
            phone: form.phone,
            orderDate: form.orderDate,
            orderTime: form.orderTime,
            content: form.content,
          }),
        });
        if (res.ok) await load();
      } else {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            customerName: form.customerName,
            phone: form.phone,
            orderDate: form.orderDate || undefined,
            orderTime: form.orderTime || undefined,
            content: form.content,
          }),
        });
        if (res.ok) await load();
      }
      setFormOpen(false);
    } finally {
      setSaving(false);
    }
  }

  async function patchStatus(o: OrderRow, dir: -1 | 1) {
    const next = neighborStatus(o.status, dir);
    if (!next) return;
    const res = await fetch(`/api/orders/${o.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    if (res.ok) await load();
  }

  async function confirmDelete() {
    if (!deleting) return;
    const res = await fetch(`/api/orders/${deleting.id}`, { method: "DELETE" });
    if (res.ok) await load();
    setDeleting(null);
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#0a0a0a] text-zinc-100">
      <header className="flex shrink-0 items-center justify-between gap-4 border-b border-zinc-800 px-4 py-3 md:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/seleccion"
            aria-label="Volver"
            className={cn(
              buttonVariants({ variant: "ghost", size: "icon" }),
              "shrink-0",
            )}
          >
            <ArrowLeft className="size-5" />
          </Link>
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
            CE
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold tracking-tight md:text-xl">
              {title}
            </h1>
            <p className="flex items-center gap-1.5 text-xs text-emerald-400">
              <span className="size-1.5 rounded-full bg-emerald-400" />
              Conectado
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!readOnly && (
            <Button
              size="sm"
              className="gap-1 bg-emerald-600 text-white hover:bg-emerald-700"
              onClick={openCreate}
            >
              <Plus className="size-4" />
              Nuevo
            </Button>
          )}
          <Button
            variant="outline"
            size="icon"
            className="border-zinc-700 bg-zinc-900"
            onClick={() => void load()}
            disabled={loading}
            aria-label="Actualizar"
          >
            <RefreshCw
              className={`size-4 ${loading ? "animate-spin" : ""}`}
            />
          </Button>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 p-3 md:grid-cols-3 md:gap-4 md:p-4">
        {STATUS_ORDER.map((status) => {
          const meta = COLUMN_META[status];
          const list = byStatus[status];
          const Icon =
            meta.icon === "check"
              ? Check
              : meta.icon === "flame"
                ? Flame
                : CheckCheck;
          return (
            <div
              key={status}
              className="flex min-h-[50vh] flex-col rounded-xl border border-zinc-800 bg-zinc-950/50 md:min-h-0"
            >
              <div
                className={`flex items-center justify-between gap-2 rounded-t-xl border px-3 py-2 ${meta.headerClass}`}
              >
                <div className="flex items-center gap-2 font-semibold tracking-wide">
                  <Icon className="size-4 shrink-0" />
                  <span className="text-sm">{meta.label}</span>
                </div>
                <span className="flex size-7 items-center justify-center rounded-full bg-black/30 text-sm font-bold">
                  {list.length}
                </span>
              </div>
              <ScrollArea className="min-h-0 flex-1 p-2">
                <div className="flex flex-col gap-2 pr-2 pb-4">
                  {list.length === 0 ? (
                    <p className="py-8 text-center text-sm text-zinc-500">
                      Sin pedidos
                    </p>
                  ) : (
                    list.map((o) => (
                      <Card
                        key={o.id}
                        className="border-zinc-700 bg-zinc-900/80 p-3 shadow-md"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2">
                            <User className="size-4 shrink-0 text-zinc-400" />
                            <span className="truncate font-medium">
                              {o.customerName}
                            </span>
                          </div>
                          <span className="shrink-0 text-xs text-zinc-400">
                            {o.orderTime}
                          </span>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-3 text-xs text-zinc-400">
                          <span className="flex items-center gap-1">
                            <Calendar className="size-3.5" />
                            {o.orderDate}
                          </span>
                          <span className="flex items-center gap-1">
                            <Phone className="size-3.5" />
                            {o.phone}
                          </span>
                        </div>
                        <p className="mt-2 flex gap-2 text-sm leading-snug text-zinc-200">
                          <FileText className="mt-0.5 size-4 shrink-0 text-zinc-500" />
                          {o.content}
                        </p>
                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-zinc-800 pt-2">
                          <div className="flex gap-1">
                            {!readOnly && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="icon-xs"
                                  className="size-8"
                                  disabled={!neighborStatus(o.status, -1)}
                                  onClick={() => void patchStatus(o, -1)}
                                  aria-label="Estado anterior"
                                >
                                  <ChevronLeft className="size-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon-xs"
                                  className="size-8"
                                  disabled={!neighborStatus(o.status, 1)}
                                  onClick={() => void patchStatus(o, 1)}
                                  aria-label="Siguiente estado"
                                >
                                  <ChevronRight className="size-4" />
                                </Button>
                              </>
                            )}
                          </div>
                          {!readOnly && (
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="icon-xs"
                                className="size-8 text-sky-400 hover:text-sky-300"
                                onClick={() => openEdit(o)}
                                aria-label="Editar"
                              >
                                <Pencil className="size-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon-xs"
                                className="size-8 text-red-400 hover:text-red-300"
                                onClick={() => setDeleting(o)}
                                aria-label="Eliminar"
                              >
                                <Trash2 className="size-4" />
                              </Button>
                            </div>
                          )}
                        </div>
                      </Card>
                    ))
                  )}
                </div>
              </ScrollArea>
            </div>
          );
        })}
      </div>

      <footer className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-zinc-800 px-4 py-3 text-sm text-zinc-400 md:px-6">
        <span>Total: {orders.length}</span>
        <div className="flex flex-wrap gap-3">
          <span className="text-emerald-400">Confirmado: {counts[0]}</span>
          <span className="text-amber-400">Preparación: {counts[1]}</span>
          <span className="text-sky-400">Terminado: {counts[2]}</span>
        </div>
      </footer>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="border-zinc-800 bg-zinc-950 text-zinc-100 sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Editar pedido" : "Nuevo pedido"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-3 py-2">
            <div className="grid gap-1.5">
              <Label htmlFor="customerName">Cliente</Label>
              <Input
                id="customerName"
                value={form.customerName}
                onChange={(e) =>
                  setForm((f) => ({ ...f, customerName: e.target.value }))
                }
                className="border-zinc-700 bg-zinc-900"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="phone">Teléfono</Label>
              <Input
                id="phone"
                value={form.phone}
                onChange={(e) =>
                  setForm((f) => ({ ...f, phone: e.target.value }))
                }
                className="border-zinc-700 bg-zinc-900"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="grid gap-1.5">
                <Label htmlFor="orderDate">Fecha</Label>
                <Input
                  id="orderDate"
                  value={form.orderDate}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, orderDate: e.target.value }))
                  }
                  className="border-zinc-700 bg-zinc-900"
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="orderTime">Hora</Label>
                <Input
                  id="orderTime"
                  value={form.orderTime}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, orderTime: e.target.value }))
                  }
                  className="border-zinc-700 bg-zinc-900"
                />
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="content">Pedido</Label>
              <Textarea
                id="content"
                rows={4}
                value={form.content}
                onChange={(e) =>
                  setForm((f) => ({ ...f, content: e.target.value }))
                }
                className="border-zinc-700 bg-zinc-900"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancelar
            </Button>
            <Button
              className="bg-emerald-600 hover:bg-emerald-700"
              disabled={saving}
              onClick={() => void submitForm()}
            >
              {saving ? "Guardando…" : "Guardar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleting} onOpenChange={() => setDeleting(null)}>
        <AlertDialogContent className="border-zinc-800 bg-zinc-950 text-zinc-100">
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar pedido?</AlertDialogTitle>
            <AlertDialogDescription className="text-zinc-400">
              Esta acción no se puede deshacer. El pedido de{" "}
              <strong>{deleting?.customerName}</strong> se eliminará.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-zinc-700 bg-zinc-900">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={() => void confirmDelete()}
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
