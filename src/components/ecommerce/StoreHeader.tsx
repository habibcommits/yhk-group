"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingBag, Shield } from "lucide-react";
import { YhkMark } from "@/components/brand/YhkMark";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { useCart } from "@/components/ecommerce/CartContext";
import {
  buildDomainHref,
  buildEcommerceHref,
  ECOMMERCE_DOMAIN,
} from "@/lib/domain-routing";

export function StoreHeader({ isAdminView = false }: { isAdminView?: boolean }) {
  const { itemCount, openDrawer } = useCart();
  const [host, setHost] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setHost(window.location.host);
    }
  }, []);

  const storeHomeHref = buildEcommerceHref("/", host);
  const checkoutHref = buildEcommerceHref("/checkout", host);
  const adminHref = buildEcommerceHref("/admin", host);
  const parentHref = buildDomainHref("root", "/", host);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md transition-colors duration-200 dark:border-slate-800 dark:bg-[#0B1120]/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4">
          <Link
            href={storeHomeHref}
            className="flex items-center gap-3 transition-opacity hover:opacity-85"
          >
            <YhkMark className="h-5 w-auto" />
            <div className="flex flex-col">
              <span className="font-display text-sm font-bold tracking-tight text-[#0F172A] dark:text-white">
                YHK Store
              </span>
              <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                {ECOMMERCE_DOMAIN}
              </span>
            </div>
          </Link>
        </div>

        <nav
          aria-label="Store navigation"
          className="hidden items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300 md:flex"
        >
          <Link
            href={storeHomeHref}
            className="transition-colors hover:text-[#0F172A] dark:hover:text-white"
          >
            Catalog
          </Link>
          {!isAdminView && (
            <Link
              href={checkoutHref}
              className="transition-colors hover:text-[#0F172A] dark:hover:text-white"
            >
              Checkout
            </Link>
          )}
          <a
            href={parentHref}
            className="text-slate-400 transition-colors hover:text-[#0F172A] dark:hover:text-white"
          >
            YHK Group
          </a>
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href={adminHref}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
              isAdminView
                ? "border-[#6366F1] bg-[#6366F1]/10 text-[#6366F1]"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            }`}
          >
            <Shield className="h-3.5 w-3.5" />
            <span>Admin</span>
          </Link>

          <ThemeToggle />

          {!isAdminView && (
            <button
              type="button"
              onClick={openDrawer}
              className="inline-flex items-center gap-2 rounded-md bg-[#0F172A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#6366F1] dark:bg-white dark:text-[#0F172A] dark:hover:bg-[#6366F1] dark:hover:text-white"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Cart ({itemCount})</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
