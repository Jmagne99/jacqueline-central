export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { startDailyPurgeScheduler } = await import("@/lib/scheduler");
  startDailyPurgeScheduler();
}
