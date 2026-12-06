import type { ReactNode } from "react";

export function PanelChrome({
  title,
  lead,
  children,
}: {
  title: string;
  lead?: string;
  children: ReactNode;
}) {
  return (
    <div className="panel-wrap">
      <h1 className="panel-title">{title}</h1>
      {lead && <p className="panel-lead">{lead}</p>}
      {children}
    </div>
  );
}