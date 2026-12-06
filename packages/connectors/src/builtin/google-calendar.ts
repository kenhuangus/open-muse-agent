import type { ConnectorDefinition } from "../types.js";
import {
  isSandboxTestAccountMode,
  liveConnectionPending,
  sandboxConnectionSuccess,
} from "../sandbox.js";

export const googleCalendarConnector: ConnectorDefinition = {
  manifest: {
    id: "google_calendar",
    name: "Google Calendar",
    version: "0.1.0",
    description:
      "Retrieve, create, update, and cancel calendar events via Google Calendar API.",
    classification: "read_write",
    authentication: "oauth2",
    supportedOperations: [
      "calendars.list",
      "events.list",
      "events.get",
      "events.create",
      "events.update",
      "events.cancel",
      "freebusy.query",
    ],
    permissions: [
      "calendar.readonly",
      "calendar.events",
      "calendar.freebusy",
    ],
    rateLimits: { requestsPerMinute: 600 },
    securityRequirements: [
      "oauth_token_isolated_from_model_context",
      "sentinel_approval_for_write",
      "user_visible_external_access",
    ],
  },
  async testConnection(options) {
    const config = options.config ?? {};
    if (isSandboxTestAccountMode(config)) {
      return sandboxConnectionSuccess(
        "google_calendar",
        "stub calendar primary@sandbox.open-muse.local"
      );
    }
    if (
      typeof config.refreshToken === "string" &&
      config.refreshToken.length > 0
    ) {
      return {
        ok: true,
        mode: "live",
        message:
          "Google Calendar refresh token present; live API verification pending",
        liveVerificationPending: true,
      };
    }
    return liveConnectionPending("google_calendar");
  },
};