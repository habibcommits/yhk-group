import React from "react";
import {
  DIVISIONS,
  GROUP_IDENTITY,
  ROOT_DOMAIN,
  type SubdomainKey,
} from "@/config/domains";
import { OfficialLogo } from "@/components/brand/OfficialLogo";
import { DomainLink } from "@/components/brand/DomainLink";
import { TaglineText } from "@/components/brand/TaglineText";

interface SiteFooterProps {
  serverHost?: string | null;
  activeDomain: "root" | SubdomainKey;
}

export function SiteFooter({
  serverHost = null,
  activeDomain,
}: SiteFooterProps) {
  return (
    <footer className="border-t border-slate-800 bg-[#0F172A] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <OfficialLogo
              brand="group"
              layout="horizontal"
              surface="dark"
              className="h-8 w-auto"
            />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate-400">
              Corporate holding company uniting creative services, digital
              products, consumer retail, and emerging ventures.
            </p>
            <p className="mt-4 text-xs">
              <TaglineText parts={GROUP_IDENTITY.taglineParts} surface="dark" />
            </p>
          </div>

          <div className="md:col-span-4">
            <h3 className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
              Domain Directory
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <DomainLink
                  targetDomain="root"
                  serverHost={serverHost}
                  className={`transition-colors hover:text-white ${
                    activeDomain === "root"
                      ? "font-medium text-white"
                      : "text-slate-400"
                  }`}
                >
                  {ROOT_DOMAIN} — YHK Group
                </DomainLink>
              </li>
              {DIVISIONS.map((div) => (
                <li key={div.key}>
                  <DomainLink
                    targetDomain={div.key}
                    serverHost={serverHost}
                    className={`transition-colors hover:text-white ${
                      activeDomain === div.key
                        ? "font-medium text-white"
                        : "text-slate-400"
                    }`}
                  >
                    {div.fqdn} — {div.name}
                  </DomainLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
              Identity Standard
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              YHK Brand Identity Manual v1.0. Midnight Slate, Pure White, and
              Royal Indigo set in Sora and Inter.
            </p>
            <div className="mt-5 flex items-center gap-2.5 text-[11px] font-mono text-slate-400">
              <span
                className="h-4 w-4 rounded-sm border border-slate-700 bg-[#0F172A]"
                title="Midnight Slate #0F172A"
              />
              <span
                className="h-4 w-4 rounded-sm border border-slate-700 bg-white"
                title="Pure White #FFFFFF"
              />
              <span
                className="h-4 w-4 rounded-sm border border-white/20 bg-[#6366F1]"
                title="Royal Indigo #6366F1"
              />
              <span className="ml-1">v1.0 · B2–C</span>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-slate-800/80 pt-7 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© 2026 YHK Group. All rights reserved.</p>
          <p>Building Brands. Creating Opportunities.</p>
        </div>
      </div>
    </footer>
  );
}
