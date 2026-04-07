import { deleteAllEventos } from "@/lib/supabase/server";

export async function purgeAllOrders(): Promise<number> {
  return deleteAllEventos();
}
