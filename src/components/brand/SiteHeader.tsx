"use client";

import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, ArrowUpRight, Menu, X } from "lucide-react";
import {
  DIVISIONS,
  ROOT_DOMAIN,
  type BrandKey,
  type SubdomainKey,
} from "@/config/domains";
import { DomainLink } from "@/components/brand/DomainLink";
import { OfficialLogo } from "@/components/brand/OfficialLogo";
import { TaglineText } from "@/components/brand/TaglineText";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

interface SiteHeaderProps {
  activeDomain: "root" | SubdomainKey;
  serverHost?: string | null;
}

export function SiteHeader({
  activeDomain,
  serverHost = null,
}: SiteHeaderProps) {
  const isRoot = activeDomain === "root";
  const activeBrand: BrandKey = isRoot ? "group" : activeDomain;
  const activeDivision = isRoot
    ? null
    : DIVISIONS.find((d) => d.key === activeDomain) ?? null;

  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
        setMobileOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setMobileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  function openMenu() {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    setMenuOpen(true);
  }

  function scheduleCloseMenu() {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => setMenuOpen(false), 140);
  }

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 border-b border-slate-200/90 bg-white/92 backdrop-blur-md transition-colors duration-200 dark:border-slate-800/90 dark:bg-[#0B1120]/92"
    >
      {/* Subtle Architectural Domain Bar */}
      <div className="hidden border-b border-slate-100 dark:border-slate-800/70 sm:block">
        <div className="mx-auto flex h-8 max-w-7xl items-center justify-between px-6 lg:px-8">
          <div className="no-scrollbar flex items-center gap-5 overflow-x-auto text-[11px] font-mono">
            <DomainLink
              targetDomain="root"
              serverHost={serverHost}
              className={`border-b-2 py-1.5 transition-colors ${
                isRoot
                  ? "border-[#6366F1] font-semibold text-[#0F172A] dark:text-white"
                  : "border-transparent text-slate-500 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              {ROOT_DOMAIN}
            </DomainLink>

            {DIVISIONS.map((div) => {
              const active = activeDomain === div.key;
              return (
                <DomainLink
                  key={div.key}
                  targetDomain={div.key}
                  serverHost={serverHost}
                  className={`border-b-2 py-1.5 transition-colors ${
                    active
                      ? "border-[#6366F1] font-semibold text-[#0F172A] dark:text-white"
                      : "border-transparent text-slate-500 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  {div.fqdn}
                </DomainLink>
              );
            })}
          </div>

          <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
            {activeDivision ? activeDivision.category : "Corporate Holding"}
          </span>
        </div>
      </div>

      {/* Primary Navigation Row */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <DomainLink
          targetDomain={isRoot ? "root" : activeDomain}
          serverHost={serverHost}
          className="flex shrink-0 items-center py-1 transition-opacity hover:opacity-85"
          aria-label={activeDivision ? activeDivision.name : "YHK Group"}
        >
          <OfficialLogo
            brand={activeBrand}
            layout="horizontal"
            surface="adaptive"
            className="h-7 w-auto"
          />
        </DomainLink>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300 lg:flex"
        >
          {isRoot ? (
            <a
              href="#hero-section"
              className="transition-colors hover:text-[#0F172A] dark:hover:text-white"
            >
              Overview
            </a>
          ) : (
            <DomainLink
              targetDomain="root"
              serverHost={serverHost}
              className="transition-colors hover:text-[#0F172A] dark:hover:text-white"
            >
              YHK Group
            </DomainLink>
          )}

          <div onMouseEnter={openMenu} onMouseLeave={scheduleCloseMenu}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              className={`inline-flex items-center gap-1 transition-colors ${
                menuOpen
                  ? "text-[#0F172A] dark:text-white"
                  : "hover:text-[#0F172A] dark:hover:text-white"
              }`}
            >
              <span>Businesses</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  menuOpen ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>

          {isRoot ? (
            <>
              <a
                href="#architecture-section"
                className="transition-colors hover:text-[#0F172A] dark:hover:text-white"
              >
                Architecture
              </a>
              <a
                href="#brand-section"
                className="transition-colors hover:text-[#0F172A] dark:hover:text-white"
              >
                Brand System
              </a>
            </>
          ) : (
            <a
              href="#entities"
              className="transition-colors hover:text-[#0F172A] dark:hover:text-white"
            >
              Capabilities
            </a>
          )}

          <a
            href="#contact-section"
            className="transition-colors hover:text-[#0F172A] dark:hover:text-white"
          >
            Contact
          </a>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          <a
            href="#contact-section"
            className="hidden items-center gap-1.5 rounded-md bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#6366F1] dark:bg-white dark:text-[#0F172A] dark:hover:bg-[#6366F1] dark:hover:text-white sm:inline-flex"
          >
            <span>Get in touch</span>
          </a>

          <ThemeToggle />

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Structured Architectural Businesses Directory Dropdown */}
      {menuOpen && (
        <div
          onMouseEnter={openMenu}
          onMouseLeave={scheduleCloseMenu}
          className="animate-dropdown absolute inset-x-0 top-full border-b border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-[#0F172A]"
        >
          <div className="mx-auto max-w-7xl px-6 py-8 lg:px-8">
            <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Operating Divisions &amp; Subdomains
              </p>
              <DomainLink
                targetDomain="root"
                serverHost={serverHost}
                onClick={() => setMenuOpen(false)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#0F172A] transition-colors hover:text-[#6366F1] dark:text-slate-200"
              >
                <span>Overview on {ROOT_DOMAIN}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </DomainLink>
            </div>

            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              {DIVISIONS.map((div) => (
                <div key={div.key} className="space-y-3">
                  <div className="flex items-baseline justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                    <DomainLink
                      targetDomain={div.key}
                      serverHost={serverHost}
                      onClick={() => setMenuOpen(false)}
                      className="inline-flex items-center transition-opacity hover:opacity-80"
                    >
                      <OfficialLogo
                        brand={div.key}
                        layout="horizontal"
                        surface="adaptive"
                        className="h-6 w-auto"
                      />
                    </DomainLink>
                    {div.status === "provisional" && (
                      <span className="font-mono text-[10px] uppercase tracking-wider text-amber-600 dark:text-amber-400">
                        Provisional
                      </span>
                    )}
                  </div>

                  <div>
                    <p className="font-mono text-[11px] text-slate-400">
                      {div.fqdn}
                    </p>
                    <p className="mt-1 text-xs">
                      <TaglineText parts={div.taglineParts} surface="adaptive" />
                    </p>
                  </div>

                  <ul className="space-y-1.5 pt-1">
                    {div.entities.map((ent) => (
                      <li key={ent.slug}>
                        <DomainLink
                          targetDomain={div.key}
                          path={ent.path}
                          serverHost={serverHost}
                          onClick={() => setMenuOpen(false)}
                          className="group flex items-center justify-between py-1 text-xs text-slate-600 transition-colors hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white"
                        >
                          <span className="group-hover:underline group-hover:underline-offset-4">
                            {ent.name}
                          </span>
                          <span className="font-mono text-[10px] text-slate-400">
                            {ent.path}
                          </span>
                        </DomainLink>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Clean Mobile Drawer */}
      {mobileOpen && (
        <div className="animate-dropdown border-t border-slate-200 bg-white px-4 py-6 dark:border-slate-800 dark:bg-[#0F172A] lg:hidden">
          <div className="space-y-1">
            {isRoot ? (
              <>
                <a
                  href="#hero-section"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Overview
                </a>
                <a
                  href="#divisions-section"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Businesses
                </a>
                <a
                  href="#architecture-section"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Domain Architecture
                </a>
                <a
                  href="#brand-section"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Brand System
                </a>
              </>
            ) : (
              <>
                <DomainLink
                  targetDomain="root"
                  serverHost={serverHost}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Parent Hub ({ROOT_DOMAIN})
                </DomainLink>
                <a
                  href="#entities"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Capabilities
                </a>
              </>
            )}
          </div>

          <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
            <p className="px-3 font-mono text-[11px] uppercase tracking-wider text-slate-400">
              Subdomains
            </p>
            <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
              {DIVISIONS.map((div) => (
                <DomainLink
                  key={div.key}
                  targetDomain={div.key}
                  serverHost={serverHost}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between rounded-md border border-slate-200 px-3 py-2 text-xs text-slate-700 dark:border-slate-800 dark:text-slate-200"
                >
                  <span className="font-medium">{div.name}</span>
                  <span className="font-mono text-[11px] text-slate-400">
                    {div.fqdn}
                  </span>
                </DomainLink>
              ))}
            </div>
          </div>

          <a
            href="#contact-section"
            onClick={() => setMobileOpen(false)}
            className="mt-5 flex w-full items-center justify-center rounded-md bg-[#0F172A] px-4 py-2.5 text-sm font-semibold text-white dark:bg-white dark:text-[#0F172A]"
          >
            Get in touch
          </a>
        </div>
      )}
    </header>
  );
}
