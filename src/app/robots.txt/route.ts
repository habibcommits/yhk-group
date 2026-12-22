import { NextRequest, NextResponse } from "next/server";
import { getHostContext } from "@/lib/seo";
import { resolveHostTarget } from "@/lib/domain-routing";

export const dynamic = "force-dynamic";

export function GET(request: NextRequest) {
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto");
  const ctx = getHostContext(host, proto);
  const target = resolveHostTarget(ctx.host);

  const lines = [
    "User-agent: *",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /admin/",
  ];

  // Prevent indexing internal /sites/* rewrite routes on custom domains;
  // each subdomain is indexed cleanly at its own root & entity paths.
  if (!ctx.isPreview) {
    lines.push("Disallow: /sites/");
  }

  lines.push("");
  lines.push(`Sitemap: ${ctx.origin}/sitemap.xml`);

  if (target.type === "root" && !ctx.isPreview) {
    lines.push(`Sitemap: ${ctx.origin}/sitemap-index.xml`);
  }

  return new NextResponse(lines.join("\n") + "\n", {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
