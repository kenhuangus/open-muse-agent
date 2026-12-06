import pg from "pg";
import { Redis } from "ioredis";
import { loadSchedulerConfig } from "./config.js";
import { startSchedulerWorker } from "./worker.js";
import { SchedulerService } from "./scheduler-service.js";
import { EventBus } from "./event-bus.js";

const config = loadSchedulerConfig();
const pool = new pg.Pool({ connectionString: config.databaseUrl });
const redis = new Redis(config.redisUrl, { maxRetriesPerRequest: null });
const events = new EventBus(redis);
const service = new SchedulerService({ pool, redis, events });

await service.syncAll();
startSchedulerWorker({ pool, redis });

console.info("[open-muse-scheduler] worker running, repeatable jobs synced");