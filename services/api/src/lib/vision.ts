export function describeImage(input: {
  filename: string;
  mimeType: string;
  bytes: Buffer;
}): { description: string; bytes: number; mimeType: string } {
  const hint =
    input.mimeType.startsWith("image/")
      ? `image (${input.mimeType})`
      : `file (${input.mimeType})`;
  return {
    description: `Stub vision: ${input.filename} is a ${hint} of ${input.bytes.length} bytes. Swap path: OPEN_MUSE_VISION_BACKEND.`,
    bytes: input.bytes.length,
    mimeType: input.mimeType,
  };
}
