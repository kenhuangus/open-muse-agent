"use client";

export type ShellTab =
  | "chat"
  | "tasks"
  | "memory"
  | "schedules"
  | "connectors"
  | "spaces"
  | "approvals"
  | "settings"
  | "security";

const ITEMS: { id: ShellTab; label: string; icon: string }[] = [
  { id: "chat", label: "Chat", icon: "◆" },
  { id: "tasks", label: "Tasks", icon: "▣" },
  { id: "memory", label: "Memory", icon: "◎" },
  { id: "schedules", label: "Schedules", icon: "⏱" },
  { id: "connectors", label: "Connectors", icon: "⇄" },
  { id: "spaces", label: "Spaces", icon: "▢" },
  { id: "approvals", label: "Approvals", icon: "✓" },
  { id: "settings", label: "Settings", icon: "⚙" },
  { id: "security", label: "Security", icon: "⛨" },
];

export function ShellNav({ tab, onTab }: { tab: ShellTab; onTab: (t: ShellTab) => void }) {
  return (
    <aside className="sidebar" aria-label="Primary">
      <div className="sidebar-brand">
        <span className="sidebar-logo" aria-hidden>
          M
        </span>
        <div>
          <div className="sidebar-title">Open-Muse</div>
          <div className="sidebar-sub">Personal agent</div>
        </div>
      </div>
      <nav className="sidebar-nav">
        {ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`nav-item${tab === item.id ? " nav-item--active" : ""}`}
            onClick={() => onTab(item.id)}
            aria-current={tab === item.id ? "page" : undefined}
          >
            <span className="nav-icon" aria-hidden>
              {item.icon}
            </span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-foot">Inkling on Spark · Pi runtime · Sentinel gated</div>
    </aside>
  );
}