/** Minimal Prometheus text exposition (E5) — no OTel SDK required for the gate. */

type CounterMap = Map<string, number>;

const counters: CounterMap = new Map();

function key(name: string, labels: Record<string, string>): string {
  const parts = Object.entries(labels)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}="${v.replace(/"/g, '\\"')}"`)
    .join(",");
  return parts ? `${name}{${parts}}` : name;
}

export function incCounter(name: string, labels: Record<string, string> = {}, by = 1): void {
  const k = key(name, labels);
  counters.set(k, (counters.get(k) ?? 0) + by);
}

export function renderPrometheus(): string {
  const lines: string[] = [
    "# HELP open_muse_tasks_total Task lifecycle events",
    "# TYPE open_muse_tasks_total counter",
    "# HELP open_muse_policy_decisions_total Sentinel policy decisions observed by API",
    "# TYPE open_muse_policy_decisions_total counter",
  ];
  for (const [k, v] of [...counters.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    lines.push(`${k} ${v}`);
  }
  if (![...counters.keys()].some((k) => k.startsWith("open_muse_tasks_total"))) {
    lines.push(`open_muse_tasks_total{event="bootstrap"} 0`);
  }
  if (![...counters.keys()].some((k) => k.startsWith("open_muse_policy_decisions_total"))) {
    lines.push(`open_muse_policy_decisions_total{decision="ALLOW"} 0`);
  }
  return lines.join("\n") + "\n";
}

export function resetMetricsForTests(): void {
  counters.clear();
}
