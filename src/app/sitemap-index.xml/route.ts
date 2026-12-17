import { NextRequest, NextResponse } from "next/server";
import { buildSitemapIndexUrls, renderSitemapIndexXml } from "@/lib/seo";

export const dynamic = "force-dynamic";

export function GET(request: NextRequest) {
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto");

  const sitemaps = buildSitemapIndexUrls(host, proto);
  const xml = renderSitemapIndexXml(sitemaps);

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
