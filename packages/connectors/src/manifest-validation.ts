import type { ConnectorClassification, ConnectorManifest } from "@open-muse/shared";

const CLASSIFICATIONS: ConnectorClassification[] = [
  "read_only",
  "read_write",
  "transaction",
];

const AUTH_METHODS: ConnectorManifest["authentication"][] = [
  "none",
  "api_key",
  "oauth2",
  "imap",
  "mcp",
];

export interface ManifestValidationResult {
  valid: boolean;
  errors: string[];
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((item) => typeof item === "string" && item.trim().length > 0)
  );
}

export function validateConnectorManifest(
  manifest: unknown
): ManifestValidationResult {
  const errors: string[] = [];

  if (manifest === null || typeof manifest !== "object") {
    return { valid: false, errors: ["manifest must be an object"] };
  }

  const m = manifest as Record<string, unknown>;

  if (!isNonEmptyString(m.id)) {
    errors.push("id is required and must be a non-empty string");
  } else if (!/^[a-z][a-z0-9_]*$/.test(m.id)) {
    errors.push("id must be lowercase snake_case starting with a letter");
  }

  if (!isNonEmptyString(m.name)) {
    errors.push("name is required and must be a non-empty string");
  }

  if (!isNonEmptyString(m.version)) {
    errors.push("version is required and must be a non-empty string");
  }

  if (!isNonEmptyString(m.description)) {
    errors.push("description is required and must be a non-empty string");
  }

  if (
    typeof m.classification !== "string" ||
    !CLASSIFICATIONS.includes(m.classification as ConnectorClassification)
  ) {
    errors.push(
      `classification must be one of: ${CLASSIFICATIONS.join(", ")}`
    );
  }

  if (
    typeof m.authentication !== "string" ||
    !AUTH_METHODS.includes(m.authentication as ConnectorManifest["authentication"])
  ) {
    errors.push(`authentication must be one of: ${AUTH_METHODS.join(", ")}`);
  }

  if (!isStringArray(m.supportedOperations)) {
    errors.push("supportedOperations must be a non-empty string array");
  }

  if (!isStringArray(m.permissions)) {
    errors.push("permissions must be a non-empty string array");
  }

  if (!isStringArray(m.securityRequirements)) {
    errors.push("securityRequirements must be a non-empty string array");
  }

  if (m.rateLimits !== undefined) {
    const rl = m.rateLimits;
    if (
      rl === null ||
      typeof rl !== "object" ||
      typeof (rl as { requestsPerMinute?: unknown }).requestsPerMinute !==
        "number" ||
      (rl as { requestsPerMinute: number }).requestsPerMinute <= 0
    ) {
      errors.push(
        "rateLimits.requestsPerMinute must be a positive number when rateLimits is set"
      );
    }
  }

  return { valid: errors.length === 0, errors };
}