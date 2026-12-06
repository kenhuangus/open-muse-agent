import type { AppConfig } from "./config.js";

function altLocalhostOrigin(origin: string): string | null {
  try {
    const u = new URL(origin);
    if (u.hostname === "localhost") {
      u.hostname = "127.0.0.1";
      return u.origin;
    }
    if (u.hostname === "127.0.0.1") {
      u.hostname = "localhost";
      return u.origin;
    }
  } catch {
    /* ignore */
  }
  return null;
}

export function buildAllowedWebOrigins(config: AppConfig): Set<string> {
  const set = new Set<string>([config.webOrigin]);
  const alt = altLocalhostOrigin(config.webOrigin);
  if (alt) set.add(alt);

  const extra = process.env.OPEN_MUSE_EXTRA_WEB_ORIGINS?.split(",").map((s) => s.trim()) ?? [];
  for (const o of extra) {
    if (o) set.add(o);
  }
  return set;
}

export function corsOriginDelegate(config: AppConfig) {
  const allowed = buildAllowedWebOrigins(config);
  const devPermissive = process.env.NODE_ENV !== "production";

  return (origin: string | undefined, cb: (err: Error | null, allow: boolean) => void) => {
    if (!origin || allowed.has(origin)) {
      cb(null, true);
      return;
    }
    if (devPermissive) {
      cb(null, true);
      return;
    }
    cb(new Error(`CORS blocked origin: ${origin}`), false);
  };
}