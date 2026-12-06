import { randomUUID } from "node:crypto";
import type { ToolActionRequest, ToolActionResponse } from "@open-muse/shared";
import type { SystemFlags } from "./system-flags.js";

export function createSentinelClient(baseUrl: string, flags?: SystemFlags) {
  const root = baseUrl.replace(/\/$/, "");
  return async (request: ToolActionRequest): Promise<ToolActionResponse> => {
    const runtime = flags ? await flags.get() : undefined;
    if (runtime?.emergencyStop) {
      return {
        requestId: request.requestId,
        decision: "DENY",
        denialReason: "Emergency stop active",
        auditLogId: randomUUID(),
      };
    }
    const res = await fetch(`${root}/v1/evaluate`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        request,
        runtime: runtime
          ? { offlineMode: runtime.offlineMode, emergencyStop: runtime.emergencyStop }
          : undefined,
      }),
    });
    if (!res.ok) {
      throw new Error(`Sentinel error ${res.status}: ${await res.text()}`);
    }
    return (await res.json()) as ToolActionResponse;
  };
}