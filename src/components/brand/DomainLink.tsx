"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import type { SubdomainKey } from "@/config/domains";
import { buildDomainHref } from "@/lib/domain-routing";

interface DomainLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  targetDomain: "root" | SubdomainKey;
  path?: string;
  serverHost?: string | null;
  children: React.ReactNode;
}

/**
 * Resolves cross-subdomain or root links cleanly across:
 * - Production custom domains (studio.yhkgroup.com)
 * - Local development (studio.localhost:3000)
 * - Vercel preview URLs (*.vercel.app -> /sites/studio)
 */
export function DomainLink({
  targetDomain,
  path = "/",
  serverHost = null,
  children,
  ...rest
}: DomainLinkProps) {
  const [clientHost, setClientHost] = useState<string | null>(serverHost);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.host) {
      setClientHost(window.location.host);
    }
  }, []);

  const href = buildDomainHref(targetDomain, path, clientHost);
  const isInternalRoute = href.startsWith("/");

  if (isInternalRoute) {
    return (
      <Link href={href} {...rest}>
        {children}
      </Link>
    );
  }

  return (
    <a href={href} {...rest}>
      {children}
    </a>
  );
}
