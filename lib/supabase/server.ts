import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { EventoRow } from "@/lib/eventos";

const globalForSb = globalThis as unknown as {
  supabase: SupabaseClient | undefined;
};

export function getSupabase(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error(
      "Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_ANON_KEY",
    );
  }
  if (globalForSb.supabase) return globalForSb.supabase;
  const client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  if (process.env.NODE_ENV !== "production") globalForSb.supabase = client;
  return client;
}

export async function fetchEventosOrdered(): Promise<EventoRow[]> {
  const sb = getSupabase();
  const { data, error } = await sb
    .from("eventos")
    .select("*")
    .order("id", { ascending: true });
  if (error) throw error;
  return (data ?? []) as EventoRow[];
}

export async function deleteAllEventos(): Promise<number> {
  const sb = getSupabase();
  const { data, error } = await sb
    .from("eventos")
    .delete()
    .neq("id", -2147483648)
    .select("id");
  if (error) throw error;
  return data?.length ?? 0;
}
