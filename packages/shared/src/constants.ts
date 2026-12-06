/** Display name for UI, API `productName`, and Pi system prompts. */
export const PRODUCT_NAME = "Open-Muse";

export const OPEN_MUSE_API_VERSION = "v1";
/** @deprecated use OPEN_MUSE_API_VERSION */
export const MUSE_API_VERSION = OPEN_MUSE_API_VERSION;
/** @deprecated renamed — use OPEN_MUSE_API_VERSION */
export const OPEN_MUST_API_VERSION = OPEN_MUSE_API_VERSION;

export const TASK_STATES = [
  "CREATED",
  "PLANNING",
  "READY",
  "RUNNING",
  "WAITING_FOR_APPROVAL",
  "WAITING_FOR_EVENT",
  "RETRYING",
  "PAUSED",
  "COMPLETED",
  "FAILED",
  "CANCELLED",
] as const;

export const SENSITIVITY_LEVELS = [
  "public",
  "internal",
  "personal",
  "confidential",
  "highly_sensitive",
  "secret",
] as const;

export const MEMORY_KINDS = [
  "working",
  "episodic",
  "semantic",
  "procedural",
  "preference",
  "relationship",
  "goal",
  "project",
] as const;