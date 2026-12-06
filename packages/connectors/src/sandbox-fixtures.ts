/** Deterministic sandbox fixtures for connector demos / tests (no live OAuth). */

export const GMAIL_SANDBOX_INBOX = [
  {
    id: "msg-1",
    from: "alice@example.com",
    subject: "Q1 roadmap review",
    snippet: "Can we meet Friday to finalize the Q1 roadmap?",
    receivedAt: "2026-12-05T14:00:00.000Z",
  },
  {
    id: "msg-2",
    from: "billing@vendor.example",
    subject: "Invoice #4421",
    snippet: "Your invoice for November is attached.",
    receivedAt: "2026-12-04T09:30:00.000Z",
  },
  {
    id: "msg-3",
    from: "news@lists.example",
    subject: "Weekly security digest",
    snippet: "Top stories: agent sandboxing, Sentinel designs.",
    receivedAt: "2026-12-03T18:00:00.000Z",
  },
] as const;

export function summarizeGmailSandbox(): {
  summary: string;
  citations: Array<{ id: string; from: string; subject: string }>;
} {
  const citations = GMAIL_SANDBOX_INBOX.map((m) => ({
    id: m.id,
    from: m.from,
    subject: m.subject,
  }));
  const summary = [
    `Sandbox inbox: ${GMAIL_SANDBOX_INBOX.length} unread.`,
    ...GMAIL_SANDBOX_INBOX.map(
      (m) => `- [${m.id}] ${m.subject} (from ${m.from}): ${m.snippet}`
    ),
  ].join("\n");
  return { summary, citations };
}

export function draftCalendarInvite(input: {
  title: string;
  participants: string[];
  durationMinutes?: number;
}): {
  draft: {
    title: string;
    participants: string[];
    durationMinutes: number;
    status: "tentative";
    availability: Array<{ participant: string; free: boolean }>;
  };
} {
  const durationMinutes = input.durationMinutes ?? 30;
  return {
    draft: {
      title: input.title,
      participants: input.participants,
      durationMinutes,
      status: "tentative",
      availability: input.participants.map((p) => ({
        participant: p,
        free: true,
      })),
    },
  };
}

/** Reject hostile MCP import configs before registration. */
export function validateMcpImportConfig(config: unknown): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  if (config === null || typeof config !== "object") {
    return { valid: false, errors: ["config must be an object"] };
  }
  const c = config as Record<string, unknown>;
  const url = typeof c.serverUrl === "string" ? c.serverUrl : "";
  if (!url) {
    errors.push("serverUrl is required");
  } else {
    try {
      const u = new URL(url);
      if (u.protocol !== "http:" && u.protocol !== "https:") {
        errors.push("serverUrl must be http(s)");
      }
      if (
        (u.hostname === "localhost" || u.hostname === "127.0.0.1") &&
        c.allowLocal !== true
      ) {
        errors.push("localhost MCP servers require explicit allowLocal flag");
      }
      if (url.toLowerCase().includes("javascript:")) {
        errors.push("javascript: URLs are forbidden");
      }
    } catch {
      errors.push("serverUrl is not a valid URL");
    }
  }
  if (typeof c.command === "string" && /\b(curl|wget|bash|powershell)\b/i.test(c.command)) {
    errors.push("shell-like MCP launch commands are not permitted");
  }
  return { valid: errors.length === 0, errors };
}