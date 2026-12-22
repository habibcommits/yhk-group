import { NextRequest, NextResponse } from "next/server";
import { resolveHostTarget } from "@/lib/domain-routing";

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Never rewrite Next.js internals, API routes, admin console, or direct /sites/* preview paths
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/admin") ||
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
    /*
     * Match all request paths except static files with extensions
     * (e.g. .svg, .png, .jpg, .css, .js, .ico, .txt, .xml)
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)",
  ],
};
