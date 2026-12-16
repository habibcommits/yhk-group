import { ROOT_DOMAIN, isSubdomainKey, type SubdomainKey } from "@/config/domains";

export type ResolvedTarget =
  | { type: "root" }
  | { type: "subdomain"; subdomain: SubdomainKey };

/**
 * Extracts the active subdomain from an incoming Host header.
 * Supports:
 *  - Production: yhkgroup.com, www.yhkgroup.com, studio.yhkgroup.com
 *  - Local dev:  localhost:3000, studio.localhost:3000
 *  - Vercel preview URLs: *.vercel.app (falls back to root unless ?site= is used or direct /sites/* path)
 */
export function resolveHostTarget(hostHeader: string | null): ResolvedTarget {
  if (!hostHeader) return { type: "root" };

  const hostname = hostHeader.split(":")[0].toLowerCase().trim();

  if (
    hostname === ROOT_DOMAIN ||
    hostname === `www.${ROOT_DOMAIN}` ||
    hostname === "localhost" ||
    hostname === "127.0.0.1"
  ) {
    return { type: "root" };
  }

  // Local subdomain development: studio.localhost
  if (hostname.endsWith(".localhost")) {
    const sub = hostname.slice(0, -".localhost".length);
    if (isSubdomainKey(sub)) {
      return { type: "subdomain", subdomain: sub };
    }
    return { type: "root" };
  }

  // Production subdomain: studio.yhkgroup.com
  const rootSuffix = `.${ROOT_DOMAIN}`;
  if (hostname.endsWith(rootSuffix)) {
    const sub = hostname.slice(0, -rootSuffix.length);
    if (isSubdomainKey(sub)) {
      return { type: "subdomain", subdomain: sub };
    }
    return { type: "root" };
  }

  // Vercel preview deployments (*.vercel.app) default to root;
  // direct /sites/<subdomain> routes still remain accessible for previewing.
  return { type: "root" };
}

/**
 * Builds an environment-aware URL for either the parent domain or a division subdomain.
 * Used in client & server components so links work on localhost, production wildcard DNS,
 * and Vercel *.vercel.app preview URLs alike.
 */
export function buildDomainHref(
  target: "root" | SubdomainKey,
  path = "/",
  currentHost?: string | null
): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  if (!currentHost) {
    return target === "root"
      ? normalizedPath
      : `https://${target}.${ROOT_DOMAIN}${normalizedPath === "/" ? "" : normalizedPath}`;
  }

  const [rawHostname, rawPort] = currentHost.split(":");
  const hostname = rawHostname.toLowerCase();
  const portSuffix = rawPort ? `:${rawPort}` : "";

  // Localhost / *.localhost
  if (hostname === "localhost" || hostname.endsWith(".localhost")) {
    if (target === "root") {
      return `http://localhost${portSuffix}${normalizedPath}`;
    }
    return `http://${target}.localhost${portSuffix}${normalizedPath === "/" ? "" : normalizedPath}`;
  }

  // Production domain (yhkgroup.com or *.yhkgroup.com)
  if (hostname === ROOT_DOMAIN || hostname.endsWith(`.${ROOT_DOMAIN}`)) {
    if (target === "root") {
      return `https://${ROOT_DOMAIN}${normalizedPath}`;
    }
    return `https://${target}.${ROOT_DOMAIN}${normalizedPath === "/" ? "" : normalizedPath}`;
  }

  // Fallback for *.vercel.app or IP preview URLs: route internally via /sites/*
  if (target === "root") {
    return normalizedPath === "/" ? "/" : `/sites/root${normalizedPath}`;
  }
  return `/sites/${target}${normalizedPath === "/" ? "" : normalizedPath}`;
}
