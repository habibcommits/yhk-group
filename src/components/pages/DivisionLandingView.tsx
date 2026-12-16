import React from "react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { DIVISIONS, type DivisionDefinition } from "@/config/domains";
import { SiteHeader } from "@/components/brand/SiteHeader";
import { SiteFooter } from "@/components/brand/SiteFooter";
import { DomainLink } from "@/components/brand/DomainLink";
import { OfficialLogo } from "@/components/brand/OfficialLogo";
import { TaglineText } from "@/components/brand/TaglineText";
import { Reveal } from "@/components/motion/Reveal";
import { InquiryRouterForm } from "@/components/inquiry/InquiryRouterForm";

interface DivisionLandingViewProps {
  division: DivisionDefinition;
  serverHost?: string | null;
}

export function DivisionLandingView({
  division,
  serverHost = null,
}: DivisionLandingViewProps) {
  const siblingDivisions = DIVISIONS.filter((d) => d.key !== division.key);

  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-[#0F172A] transition-colors duration-200 dark:bg-[#0B1120] dark:text-white">
      <SiteHeader activeDomain={division.key} serverHost={serverHost} />

      {/* Subdomain Editorial Hero */}
      <section className="border-b border-slate-800 bg-[#0F172A] text-white">
        <div className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:px-8">
          <div className="animate-fade-up" style={{ animationDelay: "30ms" }}>
            <DomainLink
              targetDomain="root"
              serverHost={serverHost}
              className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-400 transition-colors hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>yhkgroup.com</span>
            </DomainLink>
          </div>

          <div className="mt-8 grid gap-12 lg:grid-cols-12 lg:items-center">
            <div
              className="animate-fade-up lg:col-span-6"
              style={{ animationDelay: "90ms" }}
            >
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-slate-400">
                <span>{division.heroEyebrow}</span>
                {division.status === "provisional" && (
                  <>
                    <span>·</span>
                    <span className="font-semibold text-amber-400">
                      {division.statusLabel ?? "Provisional"}
                    </span>
                  </>
                )}
              </div>

              <div className="mt-6 max-w-[220px]">
                <OfficialLogo
                  brand={division.key}
                  layout="stacked_tagline"
                  surface="dark"
                  className="h-auto w-full"
                />
              </div>
              <h1 className="sr-only">{division.name}</h1>

              <p className="mt-6 font-display text-lg font-medium">
                <TaglineText parts={division.taglineParts} surface="dark" />
              </p>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-300">
                {division.description}
              </p>

              {/* Hairline Metrics Ledger */}
              <dl className="mt-8 grid grid-cols-3 gap-6 border-t border-slate-800 pt-6">
                {division.metrics.map((m) => (
                  <div key={m.label}>
                    <dt className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                      {m.label}
                    </dt>
                    <dd className="mt-1 font-display text-xl font-semibold text-white">
                      {m.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div
              className="animate-fade-up lg:col-span-6"
              style={{ animationDelay: "160ms" }}
            >
              <div className="overflow-hidden rounded-md border border-slate-800 bg-slate-900">
                <div className="relative aspect-[16/10] w-full">
                  <img
                    src={division.coverImage}
                    alt={division.imageAlt}
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <p className="mt-3 font-mono text-[11px] text-slate-400">
                {division.accentLabel} · {division.fqdn}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Operating Entities Editorial Index */}
      <section
        id="entities"
        className="border-b border-slate-200 bg-white py-20 dark:border-slate-800 dark:bg-[#0B1120]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-2xl border-b border-slate-200 pb-8 dark:border-slate-800">
              <p className="font-mono text-xs uppercase tracking-wider text-[#6366F1]">
                Operating Entities · {division.fqdn}
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
                Focused capabilities under {division.name}.
              </h2>
            </div>
          </Reveal>

          <div className="mt-12 grid gap-x-10 gap-y-14 md:grid-cols-2">
            {division.entities.map((entity, index) => (
              <Reveal key={entity.slug} delayMs={index * 60}>
                <article className="group flex h-full flex-col justify-between border-b border-slate-200 pb-8 dark:border-slate-800">
                  <div>
                    <DomainLink
                      targetDomain={division.key}
                      path={entity.path}
                      serverHost={serverHost}
                      className="block overflow-hidden rounded-md border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden">
                        <img
                          src={entity.coverImage}
                          alt={entity.imageAlt}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                        />
                      </div>
                    </DomainLink>

                    <div className="mt-5 flex items-center justify-between font-mono text-xs text-slate-500 dark:text-slate-400">
                      <span>{entity.badge}</span>
                      <span>
                        {division.fqdn}
                        {entity.path}
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0F172A] dark:text-white">
                      {entity.name}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {entity.summary}
                    </p>

                    <ul className="mt-5 divide-y divide-slate-100 border-t border-slate-100 text-xs text-slate-600 dark:divide-slate-800 dark:border-slate-800 dark:text-slate-300">
                      {entity.deliverables.map((item) => (
                        <li key={item} className="py-2">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 flex items-center justify-between pt-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {entity.engagementModel}
                    </span>
                    <DomainLink
                      targetDomain={division.key}
                      path={entity.path}
                      serverHost={serverHost}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F172A] transition-colors hover:text-[#6366F1] dark:text-white dark:hover:text-[#6366F1]"
                    >
                      <span>View details</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </DomainLink>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Sibling Subdomains Strip */}
      <section className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-[#0F172A]/40">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Other YHK Group Divisions
          </p>
          <div className="mt-4 grid divide-y divide-slate-200 border-t border-slate-200 dark:divide-slate-800 dark:border-slate-800 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {siblingDivisions.map((sib) => (
              <DomainLink
                key={sib.key}
                targetDomain={sib.key}
                serverHost={serverHost}
                className="group flex flex-col justify-between py-5 transition-colors sm:px-6 sm:first:pl-0 sm:last:pr-0"
              >
                <div className="flex items-center justify-between">
                  <OfficialLogo
                    brand={sib.key}
                    layout="horizontal"
                    surface="adaptive"
                    className="h-5 w-auto"
                  />
                  <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#6366F1]" />
                </div>
                <p className="mt-3 font-mono text-xs text-slate-600 dark:text-slate-300">
                  {sib.fqdn}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {sib.category}
                </p>
              </DomainLink>
            ))}
          </div>
        </div>
      </section>

      {/* Scoped Inquiry Gateway */}
      <section
        id="contact-section"
        className="bg-white py-20 dark:bg-[#0B1120]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <Reveal>
                <p className="font-mono text-xs uppercase tracking-wider text-[#6366F1]">
                  Direct Gateway
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
                  Work with {division.name}.
                </h2>
                <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  Send your brief directly to the {division.name} team and select
                  the focus area that matches your project.
                </p>
              </Reveal>
            </div>
            <div className="lg:col-span-7">
              <Reveal delayMs={60}>
                <InquiryRouterForm defaultDivision={division.key} />
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter serverHost={serverHost} activeDomain={division.key} />
    </div>
  );
}
