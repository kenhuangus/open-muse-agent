import type { NextConfig } from "next";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

function loadEnvFiles(cwd: string): void {
  for (const name of [".env.local", ".env"]) {
    const path = join(cwd, name);
    if (!existsSync(path)) continue;
    for (const line of readFileSync(path, "utf8").split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq <= 0) continue;
      const key = trimmed.slice(0, eq).trim();
      const value = trimmed.slice(eq + 1).trim();
      if (!(key in process.env)) process.env[key] = value;
    }
  }
}

loadEnvFiles(process.cwd());

const apiUrl = (
  process.env.OPEN_MUSE_API_URL ??
  process.env.NEXT_PUBLIC_OPEN_MUSE_API_URL ??
  "http://127.0.0.1:8787"
).replace(/\/$/, "");

const sentinelUrl = (
  process.env.OPEN_MUSE_SENTINEL_URL ??
  process.env.SENTINEL_URL ??
  process.env.NEXT_PUBLIC_SENTINEL_URL ??
  "http://127.0.0.1:8788"
).replace(/\/$/, "");

const nextConfig: NextConfig = {
  distDir: process.env.OPEN_MUSE_WEB_DIST_DIR ?? ".next",
  async rewrites() {
    return [
      { source: "/api-backend/:path*", destination: `${apiUrl}/:path*` },
      { source: "/sentinel-backend/:path*", destination: `${sentinelUrl}/:path*` },
    ];
  },
};

export default nextConfig;