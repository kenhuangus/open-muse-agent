/** Runtime upstream URLs (set in server env; not baked at build). */
export function openMuseApiBase(): string {
  return (
    process.env.OPEN_MUSE_API_URL ??
    process.env.NEXT_PUBLIC_OPEN_MUSE_API_URL ??
    "http://127.0.0.1:8787"
  ).replace(/\/$/, "");
}

export function sentinelUpstreamBase(): string {
  return (
    process.env.OPEN_MUSE_SENTINEL_URL ??
    process.env.SENTINEL_URL ??
    process.env.NEXT_PUBLIC_SENTINEL_URL ??
    ""
  ).replace(/\/$/, "");
}