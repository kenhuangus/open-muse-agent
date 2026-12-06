export function loadSchedulerConfig() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error("DATABASE_URL is required");

  return {
    databaseUrl,
    redisUrl: process.env.REDIS_URL ?? "redis://localhost:6379",
    defaultOwnerId: process.env.OPEN_MUSE_DEFAULT_OWNER_ID ?? "owner",
  };
}

export type SchedulerConfig = ReturnType<typeof loadSchedulerConfig>;