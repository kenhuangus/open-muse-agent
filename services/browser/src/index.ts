import { loadConfig } from "./config.js";
import { buildApp, createSessionManager } from "./app.js";
import { launchChromiumBrowser } from "./playwright-launch.js";
import { createSentinelClient } from "./sentinel-client.js";

const config = loadConfig();
const sessions = createSessionManager(launchChromiumBrowser);
const evaluateSentinel = createSentinelClient(config.sentinelUrl);

const app = await buildApp({
  serviceName: config.serviceName,
  sessions,
  evaluateSentinel,
});

let shuttingDown = false;

async function shutdown(signal: string) {
  if (shuttingDown) return;
  shuttingDown = true;
  app.log.info({ signal }, "shutting_down");
  try {
    await app.close();
  } catch (err) {
    app.log.error({ err }, "fastify_close_error");
  }
  await sessions.shutdown();
  process.exit(0);
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));

await app.listen({ port: config.port, host: config.host });
app.log.info(
  { port: config.port, host: config.host, sentinelUrl: config.sentinelUrl },
  "browser_service_listening"
);