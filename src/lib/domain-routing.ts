import { ROOT_DOMAIN, isSubdomainKey, type SubdomainKey } from "@/config/domains";

export type StoreSubdomain = SubdomainKey | "ecommerce";

export const ECOMMERCE_DOMAIN =
  process.env.NEXT_PUBLIC_ECOMMERCE_DOMAIN?.trim().toLowerCase() ||
  "ecommerce.yhk.com";

export type ResolvedTarget =
  | { type: "root" }
  | { type: "subdomain"; subdomain: StoreSubdomain };

/**
 * Extracts the active subdomain from an incoming Host header.
 * Supports:
 *  - Separate e-commerce store: ecommerce.yhk.com, ecommerce.yhkgroup.com, ecommerce.localhost
 *  - Holding & divisions: yhkgroup.com, studio.yhkgroup.com, digital.yhkgroup.com, commerce.yhkgroup.com, ventures.yhkgroup.com
 *  - Local dev: localhost:3001, *.localhost:3001
 */
export function resolveHostTarget(hostHeader: string | null): ResolvedTarget {
  if (!hostHeader) return { type: "root" };

  const hostname = hostHeader.split(":")[0].toLowerCase().trim();

  if (
    hostname === ECOMMERCE_DOMAIN ||
    hostname === "ecommerce.localhost" ||
    hostname === `ecommerce.${ROOT_DOMAIN}`
  ) {
    return { type: "subdomain", subdomain: "ecommerce" };
  }

  if (
    hostname === ROOT_DOMAIN ||
    hostname === `www.${ROOT_DOMAIN}` ||
    hostname === "localhost" ||
    hostname === "127.0.0.1"
  ) {
    return { type: "root" };
  }

  if (hostname.endsWith(".localhost")) {
    const sub = hostname.slice(0, -".localhost".length);
    if (sub === "ecommerce" || isSubdomainKey(sub)) {
      return { type: "subdomain", subdomain: sub };
    }
    return { type: "root" };
  }

  const rootSuffix = `.${ROOT_DOMAIN}`;
  if (hostname.endsWith(rootSuffix)) {
    const sub = hostname.slice(0, -rootSuffix.length);
    if (sub === "ecommerce" || isSubdomainKey(sub)) {
      return { type: "subdomain", subdomain: sub };
    }
    return { type: "root" };
  }

  return { type: "root" };
}

/**
 * Builds an environment-aware URL for either the parent domain, a division subdomain, or ecommerce.yhk.com.
 */
export function buildDomainHref(
  target: "root" | StoreSubdomain,
  path = "/",
  currentHost?: string | null
): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  if (!currentHost) {
    if (target === "root") return normalizedPath;
    if (target === "ecommerce") {
      return `https://${ECOMMERCE_DOMAIN}${normalizedPath === "/" ? "" : normalizedPath}`;
    }
    return `https://${target}.${ROOT_DOMAIN}${normalizedPath === "/" ? "" : normalizedPath}`;
  }

  const [rawHostname, rawPort] = currentHost.split(":");
  const hostname = rawHostname.toLowerCase();
  const portSuffix = rawPort ? `:${rawPort}` : "";

  if (hostname === "localhost" || hostname.endsWith(".localhost")) {
    if (target === "root") {
      return `http://localhost${portSuffix}${normalizedPath}`;
    }
    return `http://${target}.localhost${portSuffix}${normalizedPath === "/" ? "" : normalizedPath}`;
  }

  if (
    hostname === ROOT_DOMAIN ||
    hostname.endsWith(`.${ROOT_DOMAIN}`) ||
    hostname === ECOMMERCE_DOMAIN
  ) {
    if (target === "root") {
      return `https://${ROOT_DOMAIN}${normalizedPath}`;
    }
    if (target === "ecommerce") {
      return `https://${ECOMMERCE_DOMAIN}${normalizedPath === "/" ? "" : normalizedPath}`;
    }
    return `https://${target}.${ROOT_DOMAIN}${normalizedPath === "/" ? "" : normalizedPath}`;
  }

  if (target === "root") {
    return normalizedPath === "/" ? "/" : `/sites/root${normalizedPath}`;
  }
  return `/sites/${target}${normalizedPath === "/" ? "" : normalizedPath}`;
}

/**
 * Builds internal navigation links inside the separate e-commerce store.
 * Uses clean root-relative paths (/products, /checkout, /admin) on ecommerce.yhk.com & ecommerce.localhost,
 * and /sites/ecommerce/* when previewed via localhost:3001/sites/ecommerce or *.vercel.app.
 */
export function buildEcommerceHref(
  path = "/",
  currentHost?: string | null
): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  if (!currentHost) {
    return normalizedPath;
  }

  const hostname = currentHost.split(":")[0].toLowerCase().trim();
  if (
    hostname === ECOMMERCE_DOMAIN ||
    hostname === "ecommerce.localhost" ||
    hostname === `ecommerce.${ROOT_DOMAIN}`
  ) {
    return normalizedPath;
  }

  return `/sites/ecommerce${normalizedPath === "/" ? "" : normalizedPath}`;
}
