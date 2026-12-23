import { DIVISIONS, ROOT_DOMAIN } from "@/config/domains";
import { resolveHostTarget } from "@/lib/domain-routing";

export interface SitemapEntry {
  loc: string;
  lastmod: string;
  changefreq: "daily" | "weekly" | "monthly";
  priority: string;
}

const BUILD_LASTMOD = new Date().toISOString().split("T")[0];

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function getHostContext(
  hostHeader: string | null,
  forwardedProto?: string | null
) {
  const rawHost = (hostHeader || ROOT_DOMAIN).split(",")[0].trim();
  const hostname = rawHost.split(":")[0].toLowerCase();
  const isLocal =
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname.endsWith(".localhost");
  const isPreview = hostname.endsWith(".vercel.app");

  const protocol = isLocal
    ? "http"
    : forwardedProto?.split(",")[0].trim() || "https";

  return {
    host: rawHost,
    hostname,
    protocol,
    origin: `${protocol}://${rawHost}`,
    isLocal,
    isPreview,
  };
}

export function buildSitemapEntries(
  hostHeader: string | null,
  forwardedProto?: string | null
): SitemapEntry[] {
  const ctx = getHostContext(hostHeader, forwardedProto);
  const target = resolveHostTarget(ctx.host);

  if (target.type === "subdomain") {
    if (target.subdomain === "ecommerce") {
      return [
        {
          loc: `${ctx.origin}/`,
          lastmod: BUILD_LASTMOD,
          changefreq: "daily",
          priority: "1.0",
        },
        {
          loc: `${ctx.origin}/checkout`,
          lastmod: BUILD_LASTMOD,
          changefreq: "weekly",
          priority: "0.6",
        },
      ];
    }

    const division = DIVISIONS.find((d) => d.key === target.subdomain);
    if (!division) return [];

    return [
      {
        loc: `${ctx.origin}/`,
        lastmod: BUILD_LASTMOD,
        changefreq: "weekly",
        priority: "1.0",
      },
      ...division.entities.map((entity) => ({
        loc: `${ctx.origin}${entity.path}`,
        lastmod: BUILD_LASTMOD,
        changefreq: "weekly" as const,
        priority: "0.85",
      })),
    ];
  }

  // On *.vercel.app preview domains, include /sites/* paths so previews are crawlable
  if (ctx.isPreview) {
    const entries: SitemapEntry[] = [
      {
        loc: `${ctx.origin}/`,
        lastmod: BUILD_LASTMOD,
        changefreq: "weekly",
        priority: "1.0",
      },
    ];

    for (const div of DIVISIONS) {
      entries.push({
        loc: `${ctx.origin}/sites/${div.key}`,
        lastmod: BUILD_LASTMOD,
        changefreq: "weekly",
        priority: "0.9",
      });
      for (const entity of div.entities) {
        entries.push({
          loc: `${ctx.origin}/sites/${div.key}/${entity.slug}`,
          lastmod: BUILD_LASTMOD,
          changefreq: "weekly",
          priority: "0.8",
        });
      }
    }

    return entries;
  }

  // Production root domain (yhkgroup.com): canonical root hub only
  return [
    {
      loc: `${ctx.origin}/`,
      lastmod: BUILD_LASTMOD,
      changefreq: "weekly",
      priority: "1.0",
    },
  ];
}

export function renderUrlSetXml(entries: SitemapEntry[]): string {
  const urls = entries
    .map(
      (entry) => `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${escapeXml(entry.lastmod)}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

export function buildSitemapIndexUrls(
  hostHeader: string | null,
  forwardedProto?: string | null
): string[] {
  const ctx = getHostContext(hostHeader, forwardedProto);
  const portPart = ctx.host.includes(":") ? `:${ctx.host.split(":")[1]}` : "";

  if (ctx.isLocal) {
    return [
      `${ctx.protocol}://localhost${portPart}/sitemap.xml`,
      ...DIVISIONS.map(
        (div) => `${ctx.protocol}://${div.key}.localhost${portPart}/sitemap.xml`
      ),
    ];
  }

  if (ctx.isPreview) {
    return [`${ctx.origin}/sitemap.xml`];
  }

  return [
    `https://${ROOT_DOMAIN}/sitemap.xml`,
    ...DIVISIONS.map((div) => `https://${div.fqdn}/sitemap.xml`),
  ];
}

export function renderSitemapIndexXml(sitemapUrls: string[]): string {
  const nodes = sitemapUrls
    .map(
      (url) => `  <sitemap>
    <loc>${escapeXml(url)}</loc>
    <lastmod>${BUILD_LASTMOD}</lastmod>
  </sitemap>`
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${nodes}
</sitemapindex>
`;
}
