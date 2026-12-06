export type OpenMuseEventType =
  | "task.created"
  | "task.updated"
  | "task.completed"
  | "task.failed"
  | "approval.required"
  | "approval.resolved"
  | "memory.updated"
  | "artifact.created"
  | "scheduler.fired"
  | "connector.webhook"
  | "system.emergency_stop"
  | "browser.supervision";

/** @deprecated use OpenMuseEventType */
export type MuseEventType = OpenMuseEventType;

export interface OpenMuseEvent<T = Record<string, unknown>> {
  id: string;
  type: OpenMuseEventType;
  timestamp: string;
  payload: T;
  userId?: string;
  taskId?: string;
}

/** @deprecated use OpenMuseEvent */
export type MuseEvent<T = Record<string, unknown>> = OpenMuseEvent<T>;

/** @deprecated renamed — use OpenMuseEventType */
export type OpenMustEventType = OpenMuseEventType;
/** @deprecated renamed — use OpenMuseEvent */
export type OpenMustEvent<T = Record<string, unknown>> = OpenMuseEvent<T>;