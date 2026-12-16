import React from "react";
import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import type { DivisionDefinition, EntityDefinition } from "@/config/domains";
import { SiteHeader } from "@/components/brand/SiteHeader";
import { SiteFooter } from "@/components/brand/SiteFooter";
import { DomainLink } from "@/components/brand/DomainLink";
import { Reveal } from "@/components/motion/Reveal";
import { InquiryRouterForm } from "@/components/inquiry/InquiryRouterForm";

interface EntityDetailViewProps {
  division: DivisionDefinition;
  entity: EntityDefinition;
  serverHost?: string | null;
}

export function EntityDetailView({
  division,
  entity,
  serverHost = null,
}: EntityDetailViewProps) {
  const otherEntities = division.entities.filter((e) => e.slug !== entity.slug);

  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-[#0F172A] transition-colors duration-200 dark:bg-[#0B1120] dark:text-white">
      <SiteHeader activeDomain={division.key} serverHost={serverHost} />

      <section className="border-b border-slate-800 bg-[#0F172A] text-white">
        <div className="mx-auto max-w-7xl px-4 pb-14 pt-12 sm:px-6 sm:pb-16 sm:pt-16 lg:px-8">
          <div
            className="animate-fade-up flex flex-wrap items-center gap-2.5 font-mono text-xs text-slate-400"
            style={{ animationDelay: "30ms" }}
          >
            <DomainLink
              targetDomain="root"
              serverHost={serverHost}
              className="transition-colors hover:text-white"
            >
              yhkgroup.com
            </DomainLink>
            <span>/</span>
            <DomainLink
              targetDomain={division.key}
              serverHost={serverHost}
              className="inline-flex items-center gap-1 text-slate-300 transition-colors hover:text-white"
            >
              <ArrowLeft className="h-3 w-3" />
              {division.fqdn}
            </DomainLink>
            <span>/</span>
            <span className="text-white">{entity.path}</span>
          </div>

          <div
            className="animate-fade-up mt-6 max-w-3xl"
            style={{ animationDelay: "90ms" }}
          >
            <p className="font-mono text-xs uppercase tracking-wider text-[#6366F1]">
              {division.name} · {entity.badge}
            </p>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
              {entity.name}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-slate-300">
              {entity.summary}
            </p>
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-[#0B1120] sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <Reveal>
                <div className="overflow-hidden rounded-md border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
                  <div className="relative aspect-[16/10] w-full">
                    <img
                      src={entity.coverImage}
                      alt={entity.imageAlt}
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>

                <div className="mt-10">
                  <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-white">
                    Core Deliverables &amp; Scope
                  </h2>
                  <ul className="mt-4 divide-y divide-slate-100 border-t border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                    {entity.deliverables.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-3 py-3 text-sm text-slate-700 dark:text-slate-300"
                      >
                        <Check className="h-4 w-4 shrink-0 text-[#6366F1]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <dl className="mt-8 grid gap-6 border-t border-slate-200 pt-6 dark:border-slate-800 sm:grid-cols-2">
                    <div>
                      <dt className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                        Primary Audience
                      </dt>
                      <dd className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                        {entity.audience}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                        Engagement Model
                      </dt>
                      <dd className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                        {entity.engagementModel}
                      </dd>
                    </div>
                  </dl>
                </div>
              </Reveal>

              <div className="mt-12 border-t border-slate-200 pt-8 dark:border-slate-800">
                <p className="font-mono text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  More in {division.name}
                </p>
                <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                  {otherEntities.map((other) => (
                    <DomainLink
                      key={other.slug}
                      targetDomain={division.key}
                      path={other.path}
                      serverHost={serverHost}
                      className="group flex items-center justify-between py-3 text-sm transition-colors"
                    >
                      <span className="font-medium text-[#0F172A] group-hover:text-[#6366F1] dark:text-white">
                        {other.name}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-400 group-hover:text-[#6366F1]">
                        <span>{other.path}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </DomainLink>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5" id="contact-section">
              <Reveal delayMs={60}>
                <div className="mb-4">
                  <p className="font-mono text-xs uppercase tracking-wider text-[#6366F1]">
                    Start a Brief
                  </p>
                  <h2 className="mt-1 font-display text-xl font-bold text-[#0F172A] dark:text-white">
                    Inquire about {entity.name}
                  </h2>
                </div>
                <InquiryRouterForm
                  defaultDivision={division.key}
                  defaultEntitySlug={entity.slug}
                />
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter serverHost={serverHost} activeDomain={division.key} />
    </div>
  );
}
