import type { OpenMuseEvent } from "@open-muse/shared";
import type { Redis } from "ioredis";
import { randomUUID } from "node:crypto";

export const EVENTS_CHANNEL = "open-muse:events";

export type EventPublisher = {
  publish(event: Omit<OpenMuseEvent, "id" | "timestamp">): Promise<OpenMuseEvent>;
};

export class EventBus implements EventPublisher {
  constructor(private readonly redis: Redis) {}

  async publish(event: Omit<OpenMuseEvent, "id" | "timestamp">): Promise<OpenMuseEvent> {
    const full: OpenMuseEvent = {
      ...event,
      id: randomUUID(),
      timestamp: new Date().toISOString(),
    };
    await this.redis.publish(EVENTS_CHANNEL, JSON.stringify(full));
    return full;
  }
}