import { beforeEach, describe, expect, it } from "vitest";
import {
  incCounter,
  renderPrometheus,
  resetMetricsForTests,
} from "../../services/api/src/lib/metrics.js";

describe("otel / prometheus metrics (E5)", () => {
  beforeEach(() => {
    resetMetricsForTests();
  });

  it("exposes task and policy counters in Prometheus text", () => {
    incCounter("open_muse_tasks_total", { event: "created" });
    incCounter("open_muse_policy_decisions_total", { decision: "ALLOW" });
    incCounter("open_muse_policy_decisions_total", { decision: "DENY" });

    const body = renderPrometheus();
    expect(body).toContain("# TYPE open_muse_tasks_total counter");
    expect(body).toContain("# TYPE open_muse_policy_decisions_total counter");
    expect(body).toMatch(/open_muse_tasks_total\{event="created"\} 1/);
    expect(body).toMatch(/open_muse_policy_decisions_total\{decision="ALLOW"\} 1/);
    expect(body).toMatch(/open_muse_policy_decisions_total\{decision="DENY"\} 1/);
  });
});
