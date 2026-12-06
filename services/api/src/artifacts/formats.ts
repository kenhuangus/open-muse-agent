import { createHash, randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { deflateSync } from "node:zlib";
import type { ArtifactRecord } from "@open-muse/shared";

function sha(buf: Buffer): string {
  return createHash("sha256").update(buf).digest("hex");
}

function recordBase(input: {
  basePath: string;
  ownerId: string;
  taskId?: string;
  title: string;
  type: ArtifactRecord["type"];
  mimeType: string;
  storagePath: string;
  buf: Buffer;
}): ArtifactRecord {
  const now = new Date().toISOString();
  return {
    id: randomUUID(),
    ownerId: input.ownerId,
    taskId: input.taskId,
    type: input.type,
    title: input.title,
    mimeType: input.mimeType,
    storagePath: input.storagePath,
    sha256: sha(input.buf),
    version: 1,
    provenance: { sources: [], createdBy: "worker" },
    createdAt: now,
    updatedAt: now,
  };
}

/** Minimal valid PDF with escaped text body. */
export function buildPdfBytes(title: string, body: string): Buffer {
  const text = `${title}\n\n${body}`.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
  const lines = text.split("\n").slice(0, 80);
  const contentLines = ["BT", "/F1 11 Tf", "50 750 Td", "14 TL"];
  for (const line of lines) {
    contentLines.push(`(${line.slice(0, 90)}) Tj`, "T*");
  }
  contentLines.push("ET");
  const stream = contentLines.join("\n");
  const objects: string[] = [];
  objects.push("1 0 obj<< /Type /Catalog /Pages 2 0 R >>endobj\n");
  objects.push("2 0 obj<< /Type /Pages /Kids [3 0 R] /Count 1 >>endobj\n");
  objects.push(
    "3 0 obj<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>endobj\n"
  );
  objects.push(
    `4 0 obj<< /Length ${Buffer.byteLength(stream)} >>stream\n${stream}\nendstream\nendobj\n`
  );
  objects.push("5 0 obj<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>endobj\n");

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf));
    pdf += obj;
  }
  const xrefStart = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  return Buffer.from(pdf, "utf8");
}

/** Minimal DOCX (OOXML ZIP) with a single paragraph. */
export function buildDocxBytes(title: string, body: string): Buffer {
  const escape = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const paragraphs = [title, "", ...body.split("\n")]
    .slice(0, 200)
    .map(
      (line) =>
        `<w:p><w:r><w:t xml:space="preserve">${escape(line.slice(0, 500))}</w:t></w:r></w:p>`
    )
    .join("");
  const documentXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">` +
    `<w:body>${paragraphs}<w:sectPr/></w:body></w:document>`;
  const contentTypes =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
    `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
    `<Default Extension="xml" ContentType="application/xml"/>` +
    `<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>` +
    `</Types>`;
  const rels =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>` +
    `</Relationships>`;

  return zipStore([
    { name: "[Content_Types].xml", data: Buffer.from(contentTypes, "utf8") },
    { name: "_rels/.rels", data: Buffer.from(rels, "utf8") },
    { name: "word/document.xml", data: Buffer.from(documentXml, "utf8") },
  ]);
}

function crc32(buf: Buffer): number {
  let c = ~0;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i]!;
    for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
  }
  return ~c >>> 0;
}

function zipStore(files: Array<{ name: string; data: Buffer }>): Buffer {
  const parts: Buffer[] = [];
  const central: Buffer[] = [];
  let offset = 0;
  for (const file of files) {
    const name = Buffer.from(file.name, "utf8");
    const compressed = deflateSync(file.data);
    const useStore = compressed.length >= file.data.length;
    const payload = useStore ? file.data : compressed;
    const method = useStore ? 0 : 8;
    const crc = crc32(file.data);
    const local = Buffer.alloc(30 + name.length);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0, 6);
    local.writeUInt16LE(method, 8);
    local.writeUInt16LE(0, 10);
    local.writeUInt16LE(0, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(payload.length, 18);
    local.writeUInt32LE(file.data.length, 22);
    local.writeUInt16LE(name.length, 26);
    local.writeUInt16LE(0, 28);
    name.copy(local, 30);
    parts.push(local, payload);

    const cen = Buffer.alloc(46 + name.length);
    cen.writeUInt32LE(0x02014b50, 0);
    cen.writeUInt16LE(20, 4);
    cen.writeUInt16LE(20, 6);
    cen.writeUInt16LE(0, 8);
    cen.writeUInt16LE(method, 10);
    cen.writeUInt16LE(0, 12);
    cen.writeUInt16LE(0, 14);
    cen.writeUInt32LE(crc, 16);
    cen.writeUInt32LE(payload.length, 20);
    cen.writeUInt32LE(file.data.length, 24);
    cen.writeUInt16LE(name.length, 28);
    cen.writeUInt16LE(0, 30);
    cen.writeUInt16LE(0, 32);
    cen.writeUInt16LE(0, 34);
    cen.writeUInt16LE(0, 36);
    cen.writeUInt32LE(0, 38);
    cen.writeUInt32LE(offset, 42);
    name.copy(cen, 46);
    central.push(cen);
    offset += local.length + payload.length;
  }
  const centralBuf = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(centralBuf.length, 12);
  end.writeUInt32LE(offset, 16);
  end.writeUInt16LE(0, 20);
  return Buffer.concat([...parts, centralBuf, end]);
}

export async function writeArtifactPdf(input: {
  basePath: string;
  ownerId: string;
  taskId?: string;
  title: string;
  body: string;
}): Promise<ArtifactRecord> {
  const id = randomUUID();
  const dir = join(input.basePath, input.ownerId);
  await mkdir(dir, { recursive: true });
  const storagePath = join(dir, `${id}.pdf`);
  const buf = buildPdfBytes(input.title, input.body);
  await writeFile(storagePath, buf);
  return recordBase({
    ...input,
    type: "pdf",
    mimeType: "application/pdf",
    storagePath,
    buf,
  });
}

export async function writeArtifactDocx(input: {
  basePath: string;
  ownerId: string;
  taskId?: string;
  title: string;
  body: string;
}): Promise<ArtifactRecord> {
  const id = randomUUID();
  const dir = join(input.basePath, input.ownerId);
  await mkdir(dir, { recursive: true });
  const storagePath = join(dir, `${id}.docx`);
  const buf = buildDocxBytes(input.title, input.body);
  await writeFile(storagePath, buf);
  return recordBase({
    ...input,
    type: "docx",
    mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    storagePath,
    buf,
  });
}

export function analyzeSpreadsheetCsv(csv: string): {
  rowCount: number;
  columns: string[];
  numericTotals: Record<string, number>;
  summary: string;
} {
  const lines = csv
    .trim()
    .split(/\r?\n/)
    .filter((l) => l.length > 0);
  if (lines.length === 0) {
    return { rowCount: 0, columns: [], numericTotals: {}, summary: "Empty spreadsheet" };
  }
  const columns = lines[0]!.split(",").map((c) => c.trim());
  const numericTotals: Record<string, number> = {};
  for (let i = 1; i < lines.length; i++) {
    const cells = lines[i]!.split(",");
    columns.forEach((col, idx) => {
      const n = Number(cells[idx]?.trim());
      if (!Number.isNaN(n) && cells[idx]?.trim() !== "") {
        numericTotals[col] = (numericTotals[col] ?? 0) + n;
      }
    });
  }
  const rowCount = Math.max(0, lines.length - 1);
  const totalParts = Object.entries(numericTotals)
    .map(([k, v]) => `${k}=${v}`)
    .join(", ");
  return {
    rowCount,
    columns,
    numericTotals,
    summary: `Rows: ${rowCount}. Columns: ${columns.join(", ")}. Totals: ${totalParts || "none"}`,
  };
}