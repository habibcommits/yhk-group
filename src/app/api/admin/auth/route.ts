import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  getAdminCredentials,
  getAuthenticatedAdmin,
  isHttpsRequest,
  verifyCredentials,
} from "@/lib/admin-auth";
import { getDnsStatusSummary } from "@/lib/vercel-dns";

export const dynamic = "force-dynamic";

export function GET(request: NextRequest) {
  const auth = getAuthenticatedAdmin(request);
  const { usingDefaultCredentials } = getAdminCredentials();
  const dnsStatus = getDnsStatusSummary();

  return NextResponse.json({
    authenticated: auth.valid,
    username: auth.valid ? auth.username : undefined,
    usingDefaultCredentials,
    dnsStatus,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const username =
      typeof body?.username === "string" ? body.username.trim() : "";
    const password =
      typeof body?.password === "string" ? body.password.trim() : "";

    if (!username || !password) {
      return NextResponse.json(
        { error: "Username and password are required." },
        { status: 400 }
      );
    }

    if (!verifyCredentials(username, password)) {
      return NextResponse.json(
        { error: "Invalid administrator username or password." },
        { status: 401 }
      );
    }

    const token = createSessionToken(username);
    const { usingDefaultCredentials } = getAdminCredentials();
    const dnsStatus = getDnsStatusSummary();
    const response = NextResponse.json({
      ok: true,
      username,
      usingDefaultCredentials,
      dnsStatus,
    });

    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttpsRequest(request),
      path: "/",
      maxAge: 60 * 60 * 12,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}

export function DELETE(request: NextRequest) {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttpsRequest(request),
    path: "/",
    maxAge: 0,
  });
  return response;
}
