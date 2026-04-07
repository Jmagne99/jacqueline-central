"use client";

import { useRouter } from "next/navigation";
import {
  ChefHat,
  LogOut,
  Settings2,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function SeleccionPage() {
  const router = useRouter();

  async function selectPanel(panel: "cocina" | "encargado") {
    const res = await fetch("/api/auth/panel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ panel }),
    });
    if (!res.ok) return;
    router.push(panel === "cocina" ? "/panel/cocina" : "/panel/encargado");
    router.refresh();
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#0a0a0a] text-zinc-100">
      <header className="flex items-start justify-between gap-4 px-4 py-6 md:px-10 md:py-10">
        <div className="flex items-center gap-4">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-center text-[0.65rem] font-bold leading-tight text-white">
            PIZZAS &amp;
            <br />
            CENTRAL
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
              Central de Empanadas
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              Selecciona tu panel de trabajo
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          className="shrink-0 border-zinc-700 bg-zinc-900"
          onClick={() => void logout()}
        >
          <LogOut className="size-4" />
          Salir
        </Button>
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 pb-10 md:px-6">
        <Card className="flex items-center gap-4 border-zinc-800 bg-zinc-900/60 p-4 md:p-5">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-emerald-600">
            <UserRound className="size-6 text-white" />
          </div>
          <div>
            <p className="font-semibold text-white">Administrador</p>
            <p className="text-sm text-zinc-400">admin@central.com</p>
          </div>
        </Card>

        <div className="grid gap-4 md:grid-cols-2">
          <button
            type="button"
            onClick={() => void selectPanel("cocina")}
            className="text-left transition hover:opacity-95"
          >
            <Card className="h-full border-emerald-500/40 bg-zinc-950/80 p-5 ring-1 ring-emerald-500/30 transition hover:border-emerald-500/60">
              <div className="flex size-12 items-center justify-center rounded-lg bg-emerald-950">
                <ChefHat className="size-7 text-emerald-400" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-white">
                Panel de Cocina
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Vista para TV — Visualización de comandas en tiempo real
              </p>
              <div className="mt-4 flex items-center gap-2 text-xs text-emerald-400">
                <span className="size-2 rounded-full bg-emerald-400" />
                Solo lectura
              </div>
            </Card>
          </button>

          <button
            type="button"
            onClick={() => void selectPanel("encargado")}
            className="text-left transition hover:opacity-95"
          >
            <Card className="h-full border-amber-500/40 bg-zinc-950/80 p-5 ring-1 ring-amber-500/30 transition hover:border-amber-500/60">
              <div className="flex size-12 items-center justify-center rounded-lg bg-amber-950">
                <Settings2 className="size-7 text-amber-400" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-white">
                Panel de Encargado
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Vista móvil — Gestión completa de pedidos
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge className="bg-emerald-600/90 text-white hover:bg-emerald-600">
                  Crear
                </Badge>
                <Badge className="bg-sky-600/90 text-white hover:bg-sky-600">
                  Editar
                </Badge>
                <Badge className="bg-red-600/90 text-white hover:bg-red-600">
                  Eliminar
                </Badge>
              </div>
            </Card>
          </button>
        </div>
      </main>

      <footer className="py-6 text-center text-xs text-zinc-500">
        Optimizado para TV y dispositivos móviles
      </footer>
    </div>
  );
}
