import { createHmac, timingSafeEqual } from "node:crypto";

const COOKIE = "open_muse_session";

export type DevSession = {
  userId: string;
  issuedAt: number;
};

function secret(): string {
  return (
    process.env.OPEN_MUSE_DEV_AUTH_SECRET ??
    process.env.OPEN_MUSE_CREDENTIAL_MASTER_KEY ??
    "dev-only-open-muse-session"
  );
}

export function devAuthEnabled(): boolean {
  return process.env.OPEN_MUSE_DEV_AUTH === "1";
}

export function expectedDevUser(): string {
  return process.env.OPEN_MUSE_DEV_USER ?? "kenhuang";
}

export function expectedDevPassword(): string {
  return process.env.OPEN_MUSE_DEV_PASSWORD ?? "kenhuang";
}

export function signSession(session: DevSession): string {
  const payload = Buffer.from(JSON.stringify(session), "utf8").toString("base64url");
  const sig = createHmac("sha256", secret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): DevSession | null {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expect = createHmac("sha256", secret()).update(payload).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expect);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as DevSession;
    if (session.userId !== expectedDevUser()) return null;
    return session;
  } catch {
    return null;
  }
}

export function parseSessionCookie(cookieHeader: string | undefined): string | undefined {
  if (!cookieHeader) return undefined;
  const parts = cookieHeader.split(";").map((p) => p.trim());
  for (const p of parts) {
    if (p.startsWith(`${COOKIE}=`)) return p.slice(COOKIE.length + 1);
  }
  return undefined;
}

export function sessionCookieHeader(token: string): string {
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax`;
}

export { COOKIE as DEV_SESSION_COOKIE };
