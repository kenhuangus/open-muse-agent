import { describe, it, expect } from "vitest";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  buildDocxBytes,
  buildPdfBytes,
  writeArtifactDocx,
  writeArtifactPdf,
} from "../../services/api/src/artifacts/formats.js";

describe("artifact DOCX/PDF (B3)", () => {
  it("PDF magic bytes are %PDF", () => {
    const buf = buildPdfBytes("Report", "Findings line one");
    expect(buf.subarray(0, 4).toString("utf8")).toBe("%PDF");
    expect(buf.length).toBeGreaterThan(100);
  });

  it("DOCX magic bytes are PK (ZIP)", () => {
    const buf = buildDocxBytes("Report", "Body paragraph");
    expect(buf[0]).toBe(0x50);
    expect(buf[1]).toBe(0x4b);
    expect(buf.length).toBeGreaterThan(200);
  });

  it("writes non-empty files to disk", async () => {
    const dir = await mkdtemp(join(tmpdir(), "open-muse-art-"));
    try {
      const pdf = await writeArtifactPdf({
        basePath: dir,
        ownerId: "owner",
        title: "T",
        body: "hello",
      });
      const docx = await writeArtifactDocx({
        basePath: dir,
        ownerId: "owner",
        title: "T",
        body: "hello",
      });
      const pdfBytes = await readFile(pdf.storagePath);
      const docxBytes = await readFile(docx.storagePath);
      expect(pdfBytes.subarray(0, 4).toString()).toBe("%PDF");
      expect(docxBytes[0]).toBe(0x50);
      expect(pdf.mimeType).toBe("application/pdf");
      expect(docx.type).toBe("docx");
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});