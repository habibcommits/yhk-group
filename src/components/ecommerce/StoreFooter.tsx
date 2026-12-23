"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { OfficialLogo } from "@/components/brand/OfficialLogo";
import {
  buildDomainHref,
  buildEcommerceHref,
  ECOMMERCE_DOMAIN,
} from "@/lib/domain-routing";

export function StoreFooter() {
  const [host, setHost] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setHost(window.location.host);
    }
  }, []);

  return (
    <footer className="border-t border-slate-800 bg-[#0F172A] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <OfficialLogo
              brand="commerce"
              layout="horizontal"
              surface="dark"
              className="h-7 w-auto"
            />
            <p className="mt-3 font-mono text-xs text-slate-400">
              {ECOMMERCE_DOMAIN} · Curated Retail &amp; Everyday Goods
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-400">
            <Link
              href={buildEcommerceHref("/", host)}
              className="transition-colors hover:text-white"
            >
              Storefront
            </Link>
            <Link
              href={buildEcommerceHref("/checkout", host)}
              className="transition-colors hover:text-white"
            >
              Checkout
            </Link>
            <Link
              href={buildEcommerceHref("/admin", host)}
              className="transition-colors hover:text-white"
            >
              Store Admin
            </Link>
            <a
              href={buildDomainHref("root", "/", host)}
              className="transition-colors hover:text-white"
            >
              YHK Group
            </a>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-800 pt-6 text-xs text-slate-500">
          © 2026 YHK Store · {ECOMMERCE_DOMAIN}
        </div>
      </div>
    </footer>
  );
}
