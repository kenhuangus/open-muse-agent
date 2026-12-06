import type { OpenMuseEvent } from "@open-muse/shared";
import type { Redis } from "ioredis";
import { randomUUID } from "node:crypto";

const CHANNEL = "open-muse:events";

export class EventBus {
  constructor(private readonly redis: Redis) {}

  async publish(event: Omit<OpenMuseEvent, "id" | "timestamp">): Promise<OpenMuseEvent> {
    const full: OpenMuseEvent = {
      ...event,
      id: randomUUID(),
      timestamp: new Date().toISOString(),
    };
    await this.redis.publish(CHANNEL, JSON.stringify(full));
    return full;
  }

  subscribe(handler: (event: OpenMuseEvent) => void): Redis {
    const sub = this.redis.duplicate();
    sub.subscribe(CHANNEL);
    sub.on("message", (_ch, msg) => {
      handler(JSON.parse(msg) as OpenMuseEvent);
    });
    return sub;
  }
}