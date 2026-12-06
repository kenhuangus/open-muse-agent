export interface LlmModelsResponse {
  data?: Array<{ id: string }>;
}

export interface LlmHealth {
  reachable: boolean;
  baseUrl: string;
  configuredModelId: string;
  resolvedModelId: string | null;
  availableModelIds: string[];
  error?: string;
}

export async function fetchAvailableModelIds(baseUrl: string, apiKey: string): Promise<string[]> {
  const url = `${baseUrl.replace(/\/$/, "")}/models`;
  const headers: Record<string, string> = {};
  if (apiKey && apiKey !== "dummy") {
    headers.authorization = `Bearer ${apiKey}`;
  }
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(12_000) });
  if (!res.ok) {
    throw new Error(`LLM /models HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
  }
  const body = (await res.json()) as LlmModelsResponse;
  return (body.data ?? []).map((m) => m.id).filter(Boolean);
}

/** Pick Spark Inkling id when the server exposes a different alias string. */
export function resolveModelId(configuredId: string, available: string[]): string | null {
  if (available.length === 0) return null;
  if (available.includes(configuredId)) return configuredId;
  const lower = configuredId.toLowerCase();
  const normalized = lower.replace(/_/g, "-");
  if (normalized.includes("pi")) {
    const piAlias = available.find(
      (id) => id.toLowerCase() === "inkling-pi" || id.toLowerCase().endsWith("-pi")
    );
    if (piAlias) return piAlias;
  }
  const byPartial = available.find((id) => {
    const l = id.toLowerCase();
    return l === normalized || l.includes(normalized) || normalized.includes(l);
  });
  if (byPartial) return byPartial;
  return available[0] ?? null;
}

export async function probeLlmHealth(input: {
  baseUrl: string;
  apiKey: string;
  configuredModelId: string;
}): Promise<LlmHealth> {
  const base = input.baseUrl.replace(/\/$/, "");
  try {
    const available = await fetchAvailableModelIds(base, input.apiKey);
    const resolved = resolveModelId(input.configuredModelId, available);
    return {
      reachable: true,
      baseUrl: base,
      configuredModelId: input.configuredModelId,
      resolvedModelId: resolved,
      availableModelIds: available,
    };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return {
      reachable: false,
      baseUrl: base,
      configuredModelId: input.configuredModelId,
      resolvedModelId: null,
      availableModelIds: [],
      error: msg,
    };
  }
}