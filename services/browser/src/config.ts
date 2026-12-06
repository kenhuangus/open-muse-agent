export function loadConfig() {
  const port = Number(process.env.BROWSER_SERVICE_PORT ?? 8790);
  const sentinelUrl = (process.env.SENTINEL_URL ?? "http://localhost:8788").replace(
    /\/$/,
    ""
  );
  return {
    port,
    host: process.env.BROWSER_SERVICE_HOST ?? "0.0.0.0",
    sentinelUrl,
    serviceName: "open-muse-browser",
  };
}