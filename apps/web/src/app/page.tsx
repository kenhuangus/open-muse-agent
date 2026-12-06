"use client";

import { useState } from "react";
import { AgentConsole } from "@/components/AgentConsole";
import { TaskMonitor } from "@/components/TaskMonitor";
import { MemoryPanel } from "@/components/MemoryPanel";
import { ApprovalsPanel } from "@/components/ApprovalsPanel";
import { SecurityPanel } from "@/components/SecurityPanel";
import { SettingsPanel } from "@/components/SettingsPanel";
import { SchedulesPanel } from "@/components/SchedulesPanel";
import { ConnectorsPanel } from "@/components/ConnectorsPanel";
import { SpacesPanel } from "@/components/SpacesPanel";
import { ShellNav, type ShellTab } from "@/components/ShellNav";

export default function HomePage() {
  const [tab, setTab] = useState<ShellTab>("chat");

  return (
    <div className="app-shell">
      <ShellNav tab={tab} onTab={setTab} />
      <main className={`main ${tab === "chat" ? "main--chat" : "main--panel"}`}>
        {tab === "chat" && <AgentConsole />}
        {tab === "tasks" && <TaskMonitor />}
        {tab === "memory" && <MemoryPanel />}
        {tab === "schedules" && <SchedulesPanel />}
        {tab === "connectors" && <ConnectorsPanel />}
        {tab === "spaces" && <SpacesPanel />}
        {tab === "approvals" && <ApprovalsPanel />}
        {tab === "settings" && <SettingsPanel />}
        {tab === "security" && <SecurityPanel />}
      </main>
    </div>
  );
}