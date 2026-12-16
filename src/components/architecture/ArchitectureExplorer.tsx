"use client";

import React, { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import {
  DIVISIONS,
  ROOT_DOMAIN,
  type SubdomainKey,
} from "@/config/domains";
import { DomainLink } from "@/components/brand/DomainLink";
import { OfficialLogo } from "@/components/brand/OfficialLogo";

interface ArchitectureExplorerProps {
  serverHost?: string | null;
}

export function ArchitectureExplorer({
  serverHost = null,
}: ArchitectureExplorerProps) {
  const [selectedKey, setSelectedKey] = useState<SubdomainKey>("studio");
  const activeDivision =
    DIVISIONS.find((d) => d.key === selectedKey) ?? DIVISIONS[0];

  return (
    <div className="overflow-hidden rounded-md border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0F172A]">
      <div className="grid lg:grid-cols-12">
        {/* Left Navigation Rail: Root + 4 Subdomains */}
        <div className="border-b border-slate-200 dark:border-slate-800 lg:col-span-4 lg:border-b-0 lg:border-r">
          <div className="border-b border-slate-200 bg-[#0F172A] px-6 py-5 text-white dark:border-slate-800 dark:bg-[#090E1C]">
            <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
              Root Domain
            </p>
            <div className="mt-2 flex items-center justify-between gap-3">
              <OfficialLogo
                brand="group"
                layout="horizontal"
                surface="dark"
                className="h-6 w-auto"
              />
              <span className="font-mono text-xs text-slate-300">
                {ROOT_DOMAIN}
              </span>
            </div>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {DIVISIONS.map((div) => {
              const isSelected = div.key === activeDivision.key;
              return (
                <button
                  key={div.key}
                  type="button"
                  onClick={() => setSelectedKey(div.key)}
                  className={`flex w-full items-center justify-between gap-4 border-l-2 px-6 py-4 text-left transition-colors ${
                    isSelected
                      ? "border-l-[#6366F1] bg-slate-50 dark:bg-slate-900/70"
                      : "border-l-transparent bg-white hover:bg-slate-50/70 dark:bg-[#0F172A] dark:hover:bg-slate-900/40"
                  }`}
                >
                  <div>
                    <OfficialLogo
                      brand={div.key}
                      layout="horizontal"
                      surface="adaptive"
                      className="h-5 w-auto"
                    />
                    <p className="mt-1.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                      {div.fqdn}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="block font-mono text-[11px] text-slate-400">
                      {div.entities.length} entities
                    </span>
                    {div.status === "provisional" && (
                      <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-wider text-amber-600 dark:text-amber-400">
                        Provisional
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Detail Pane: Selected Subdomain Entities */}
        <div
          key={activeDivision.key}
          className="animate-panel-switch p-6 sm:p-8 lg:col-span-8"
        >
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs text-[#6366F1]">
                {activeDivision.fqdn}
              </p>
              <h3 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0F172A] dark:text-white">
                {activeDivision.name}
              </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {activeDivision.category}
              </p>
            </div>

            <DomainLink
              targetDomain={activeDivision.key}
              serverHost={serverHost}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#6366F1] dark:bg-white dark:text-[#0F172A] dark:hover:bg-[#6366F1] dark:hover:text-white"
            >
              <span>Visit {activeDivision.fqdn}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </DomainLink>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {activeDivision.entities.map((entity) => (
              <DomainLink
                key={entity.slug}
                targetDomain={activeDivision.key}
                path={entity.path}
                serverHost={serverHost}
                className="group flex flex-col justify-between border-b border-slate-200 pb-5 transition-colors dark:border-slate-800"
              >
                <div>
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-sm border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
                    <img
                      src={entity.coverImage}
                      alt={entity.imageAlt}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="mt-3.5 flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {entity.badge}
                    </span>
                    <span className="font-mono text-xs text-slate-400">
                      {entity.path}
                    </span>
                  </div>
                  <h4 className="mt-1.5 font-display text-base font-semibold text-[#0F172A] transition-colors group-hover:text-[#6366F1] dark:text-white">
                    {entity.name}
                  </h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {entity.summary}
                  </p>
                </div>

                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#0F172A] dark:text-slate-200">
                  <span>View scope</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#6366F1] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </DomainLink>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
