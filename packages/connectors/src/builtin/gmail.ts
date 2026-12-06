import type { ConnectorDefinition } from "../types.js";
import {
  isSandboxTestAccountMode,
  liveConnectionPending,
  sandboxConnectionSuccess,
} from "../sandbox.js";

export const gmailConnector: ConnectorDefinition = {
  manifest: {
    id: "gmail",
    name: "Gmail",
    version: "0.1.0",
    description:
      "Read, search, draft, and send email through Gmail with OAuth 2.0 user consent.",
    classification: "read_write",
    authentication: "oauth2",
    supportedOperations: [
      "messages.search",
      "messages.read",
      "messages.draft",
      "messages.send",
      "labels.list",
      "attachments.download",
    ],
    permissions: [
      "gmail.readonly",
      "gmail.compose",
      "gmail.send",
      "gmail.modify",
    ],
    rateLimits: { requestsPerMinute: 250 },
    securityRequirements: [
      "oauth_token_isolated_from_model_context",
      "sentinel_approval_for_send",
      "user_visible_external_access",
    ],
  },
  async testConnection(options) {
    const config = options.config ?? {};
    if (isSandboxTestAccountMode(config)) {
      return sandboxConnectionSuccess(
        "gmail",
        "stub mailbox sandbox-test@open-muse.local"
      );
    }
    if (
      typeof config.refreshToken === "string" &&
      config.refreshToken.length > 0
    ) {
      return {
        ok: true,
        mode: "live",
        message: "Gmail refresh token present; live API verification pending",
        liveVerificationPending: true,
      };
    }
    return liveConnectionPending("gmail");
  },
};