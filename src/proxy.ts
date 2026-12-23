import { NextRequest, NextResponse } from "next/server";
import { resolveHostTarget } from "@/lib/domain-routing";

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Never rewrite Next.js internals, API routes, global DNS admin console, or direct /sites/* paths
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/admin/dns") ||
    pathname.startsWith("/sites") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const target = resolveHostTarget(host);

  if (target.type === "subdomain") {
    const rewritePath =
      pathname === "/"
        ? `/sites/${target.subdomain}`
        : `/sites/${target.subdomain}${pathname}`;

    const url = request.nextUrl.clone();
    url.pathname = rewritePath;
    url.search = search;
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)",
  ],
};
