/** Prefer OPEN_MUSE_*; accept legacy OPEN_MUST_* during migration. */
export function museEnv(primary: string, legacy?: string): string | undefined {
  const v = process.env[primary];
  if (v !== undefined && v !== "") return v;
  if (legacy) {
    const old = process.env[legacy];
    if (old !== undefined && old !== "") return old;
  }
  return undefined;
}

export function museEnvBool(primary: string, legacy?: string): boolean {
  const v = museEnv(primary, legacy);
  return v === "true" || v === "1";
}