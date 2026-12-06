import type { ToolActionRequest, ToolActionResponse } from "@open-muse/shared";

export type SentinelEvaluateFn = (
  request: ToolActionRequest
) => Promise<ToolActionResponse>;

export function createSentinelClient(baseUrl: string): SentinelEvaluateFn {
  const root = baseUrl.replace(/\/$/, "");
  return async (request: ToolActionRequest): Promise<ToolActionResponse> => {
    const res = await fetch(`${root}/v1/evaluate`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(request),
    });
    if (!res.ok) {
      throw new Error(`Sentinel error ${res.status}: ${await res.text()}`);
    }
    return (await res.json()) as ToolActionResponse;
  };
}