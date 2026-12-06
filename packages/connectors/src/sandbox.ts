export const SANDBOX_TEST_ACCOUNT_CONFIG_KEY = "sandboxTestAccount";

export function isSandboxTestAccountMode(
  config: Record<string, unknown>
): boolean {
  if (config[SANDBOX_TEST_ACCOUNT_CONFIG_KEY] === true) {
    return true;
  }
  const env = process.env.OPEN_MUSE_CONNECTOR_SANDBOX;
  return env === "1" || env === "true";
}

export interface SandboxConnectionProbe {
  ok: boolean;
  mode: "sandbox" | "live";
  message: string;
  liveVerificationPending?: boolean;
}

export function sandboxConnectionSuccess(
  connectorId: string,
  detail: string
): SandboxConnectionProbe {
  return {
    ok: true,
    mode: "sandbox",
    message: `Sandbox test account accepted for ${connectorId}: ${detail}`,
  };
}

export function liveConnectionPending(
  connectorId: string
): SandboxConnectionProbe {
  return {
    ok: false,
    mode: "live",
    message: `Live credentials required for ${connectorId}; sandbox mode not enabled`,
    liveVerificationPending: true,
  };
}