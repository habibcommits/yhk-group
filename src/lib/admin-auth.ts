import crypto from "node:crypto";
import type { NextRequest } from "next/server";

export const ADMIN_COOKIE_NAME = "yhk_dns_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

export function getAdminCredentials() {
  const username = process.env.ADMIN_USERNAME?.trim() || "admin";
  const password = process.env.ADMIN_PASSWORD?.trim() || "admin";
  const usingDefaultCredentials =
    !process.env.ADMIN_USERNAME ||
    !process.env.ADMIN_PASSWORD ||
    password === "admin";

  return { username, password, usingDefaultCredentials };
}

function getSigningSecret(): string {
  return (
    process.env.DNS_ADMIN_SECRET?.trim() ||
    process.env.ADMIN_PASSWORD?.trim() ||
    "yhk-dns-local-dev-secret"
  );
}

function sha256Buffer(value: string): Buffer {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

export function verifyCredentials(username: string, password: string): boolean {
  const expected = getAdminCredentials();
  const userMatch = crypto.timingSafeEqual(
    sha256Buffer(username),
    sha256Buffer(expected.username)
  );
  const passMatch = crypto.timingSafeEqual(
    sha256Buffer(password),
    sha256Buffer(expected.password)
  );
  return userMatch && passMatch;
}

function signPayload(encodedPayload: string): string {
  return crypto
    .createHmac("sha256", getSigningSecret())
    .update(encodedPayload)
    .digest("base64url");
}

export function createSessionToken(username: string): string {
  const payload = JSON.stringify({
    u: username,
    exp: Date.now() + SESSION_TTL_MS,
  });
  const encodedPayload = Buffer.from(payload, "utf8").toString("base64url");
  const signature = signPayload(encodedPayload);
  return `${encodedPayload}.${signature}`;
}

export function verifySessionToken(token: string | undefined | null): {
  valid: boolean;
  username?: string;
} {
  if (!token) return { valid: false };
  const parts = token.split(".");
  if (parts.length !== 2) return { valid: false };

  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return { valid: false };

  const expectedSig = signPayload(encodedPayload);
  const sigMatch = crypto.timingSafeEqual(
    sha256Buffer(signature),
    sha256Buffer(expectedSig)
  );
  if (!sigMatch) return { valid: false };

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8")
    ) as { u?: string; exp?: number };

    if (!parsed.u || !parsed.exp || parsed.exp < Date.now()) {
      return { valid: false };
    }

    const expected = getAdminCredentials();
    if (parsed.u !== expected.username) {
      return { valid: false };
    }

    return { valid: true, username: parsed.u };
  } catch {
    return { valid: false };
  }
}

export function getAuthenticatedAdmin(request: NextRequest) {
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function isHttpsRequest(request: NextRequest): boolean {
  const forwardedProto = request.headers.get("x-forwarded-proto");
  if (forwardedProto) {
    return forwardedProto.split(",")[0].trim().toLowerCase() === "https";
  }
  return request.nextUrl.protocol === "https:";
}
