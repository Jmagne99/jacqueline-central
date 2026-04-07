import cron from "node-cron";
import { purgeAllOrders } from "@/lib/purge-orders";

let started = false;

/** Runs daily at configured local hour (default 02:00) in PURGE_TZ. */
export function startDailyPurgeScheduler() {
  if (started) return;
  if (process.env.DISABLE_LOCAL_CRON === "1") return;
  started = true;

  const tz =
    process.env.PURGE_TZ ?? "America/Argentina/Buenos_Aires";
  const hour = process.env.PURGE_HOUR ?? "2";
  const minute = process.env.PURGE_MINUTE ?? "0";

  cron.schedule(
    `${minute} ${hour} * * *`,
    async () => {
      try {
        const n = await purgeAllOrders();
        console.info(`[purge] Eliminados ${n} pedidos (programación local)`);
      } catch (e) {
        console.error("[purge] Error al purgar pedidos", e);
      }
    },
    { timezone: tz },
  );

  console.info(
    `[purge] Programador activo: ${minute} ${hour} * * * (${tz})`,
  );
}
