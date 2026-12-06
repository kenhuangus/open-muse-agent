export type ArtifactType =
  | "markdown"
  | "html"
  | "pdf"
  | "docx"
  | "xlsx"
  | "pptx"
  | "image"
  | "audio"
  | "svg"
  | "notebook"
  | "repository";

export interface ArtifactRecord {
  id: string;
  ownerId: string;
  taskId?: string;
  type: ArtifactType;
  title: string;
  mimeType: string;
  storagePath: string;
  sha256: string;
  version: number;
  provenance: {
    sources: string[];
    createdBy: "agent" | "user" | "worker";
  };
  createdAt: string;
  updatedAt: string;
}