import React from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import {
  BRAND_PILLARS,
  BRAND_TOKENS,
  DIVISIONS,
  GROUP_IDENTITY,
  LOGO_CONFIGURATIONS,
  REPRODUCTION_MINIMUMS,
  ROOT_DOMAIN,
} from "@/config/domains";
import { SiteHeader } from "@/components/brand/SiteHeader";
import { SiteFooter } from "@/components/brand/SiteFooter";
import { DomainLink } from "@/components/brand/DomainLink";
import { OfficialLogo } from "@/components/brand/OfficialLogo";
import { TaglineText } from "@/components/brand/TaglineText";
import { Reveal } from "@/components/motion/Reveal";
import { ArchitectureExplorer } from "@/components/architecture/ArchitectureExplorer";
import { InquiryRouterForm } from "@/components/inquiry/InquiryRouterForm";

interface RootLandingViewProps {
  serverHost?: string | null;
}

export function RootLandingView({ serverHost = null }: RootLandingViewProps) {
  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-[#0F172A] transition-colors duration-200 dark:bg-[#0B1120] dark:text-white">
      <SiteHeader activeDomain="root" serverHost={serverHost} />

      {/* Editorial Hero */}
      <section
        id="hero-section"
        className="border-b border-slate-800 bg-[#0F172A] text-white"
      >
        <div className="mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 sm:pb-20 sm:pt-24 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p
                className="animate-fade-up font-mono text-xs uppercase tracking-widest text-slate-400"
                style={{ animationDelay: "30ms" }}
              >
                {ROOT_DOMAIN} · Corporate Holding
              </p>
              <h1
                className="animate-fade-up mt-5 font-display text-4xl font-bold leading-[1.08] tracking-[-0.025em] text-white sm:text-5xl lg:text-[3.5rem]"
                style={{ animationDelay: "90ms" }}
              >
                {GROUP_IDENTITY.heroHeadline}
              </h1>
              <p
                className="animate-fade-up mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg"
                style={{ animationDelay: "150ms" }}
              >
                {GROUP_IDENTITY.heroSubtitle}
              </p>

              <div
                className="animate-fade-up mt-9 flex flex-wrap items-center gap-6"
                style={{ animationDelay: "210ms" }}
              >
                <a
                  href="#divisions-section"
                  className="inline-flex items-center gap-2 rounded-md bg-[#6366F1] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#4F46E5]"
                >
                  <span>Explore businesses</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#architecture-section"
                  className="text-sm font-medium text-slate-300 underline decoration-slate-600 underline-offset-4 transition-colors hover:text-white hover:decoration-white"
                >
                  Domain hierarchy
                </a>
              </div>
            </div>

            {/* Right Asymmetric Master Signature Block */}
            <div
              className="animate-fade-up lg:col-span-5"
              style={{ animationDelay: "160ms" }}
            >
              <div className="border border-slate-800 bg-[#0B1120] p-8 sm:p-10">
                <div className="mx-auto flex max-w-[260px] items-center justify-center py-2">
                  <OfficialLogo
                    brand="group"
                    layout="stacked_tagline"
                    surface="dark"
                    className="h-auto w-full"
                  />
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-4 text-xs text-slate-400">
                  <TaglineText
                    parts={GROUP_IDENTITY.taglineParts}
                    surface="dark"
                  />
                  <span className="font-mono text-[11px] text-slate-500">
                    B2–C · v1.0
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Hairline-Divided 4-Subdomain Strip */}
        <div className="border-t border-slate-800">
          <div className="mx-auto grid max-w-7xl divide-y divide-slate-800 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
            {DIVISIONS.map((div) => (
              <DomainLink
                key={div.key}
                targetDomain={div.key}
                serverHost={serverHost}
                className="group flex flex-col justify-between px-4 py-6 transition-colors hover:bg-slate-900/70 sm:px-6 lg:px-8"
              >
                <div className="flex items-center justify-between gap-3">
                  <OfficialLogo
                    brand={div.key}
                    layout="horizontal"
                    surface="dark"
                    className="h-5 w-auto"
                  />
                  <ArrowUpRight className="h-4 w-4 text-slate-500 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#6366F1]" />
                </div>
                <div className="mt-4">
                  <p className="font-mono text-xs text-slate-300">{div.fqdn}</p>
                  <p className="mt-1 text-xs text-slate-400">{div.category}</p>
                </div>
              </DomainLink>
            ))}
          </div>
        </div>
      </section>

      {/* Operating Divisions — Alternating Editorial Rows */}
      <section
        id="divisions-section"
        className="border-b border-slate-200 bg-white py-20 dark:border-slate-800 dark:bg-[#0B1120] sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-10 dark:border-slate-800 md:flex-row md:items-end">
              <div className="max-w-xl">
                <p className="font-mono text-xs uppercase tracking-wider text-[#6366F1]">
                  Operating Businesses
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white sm:text-4xl">
                  Four specialized divisions under one brand.
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Each division operates on its own dedicated subdomain with
                focused capabilities, while sharing the YHK visual system.
              </p>
            </div>
          </Reveal>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {DIVISIONS.map((div, index) => {
              const imageRight = index % 2 === 1;
              return (
                <Reveal key={div.key} delayMs={60}>
                  <article className="grid gap-10 py-14 lg:grid-cols-12 lg:items-center lg:gap-14">
                    {/* Photograph */}
                    <div
                      className={`lg:col-span-5 ${
                        imageRight ? "lg:order-last" : ""
                      }`}
                    >
                      <DomainLink
                        targetDomain={div.key}
                        serverHost={serverHost}
                        className="group block overflow-hidden rounded-md border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900"
                      >
                        <div className="relative aspect-[16/10] w-full overflow-hidden">
                          <img
                            src={div.coverImage}
                            alt={div.imageAlt}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                          />
                        </div>
                      </DomainLink>
                    </div>

                    {/* Editorial Content */}
                    <div className="lg:col-span-7">
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-slate-500 dark:text-slate-400">
                        <span>{div.fqdn}</span>
                        <span>·</span>
                        <span>{div.category}</span>
                        {div.status === "provisional" && (
                          <>
                            <span>·</span>
                            <span className="font-semibold text-amber-600 dark:text-amber-400">
                              Provisional
                            </span>
                          </>
                        )}
                      </div>

                      <div className="mt-4">
                        <OfficialLogo
                          brand={div.key}
                          layout="horizontal"
                          surface="adaptive"
                          className="h-8 w-auto"
                        />
                      </div>

                      <p className="mt-4 text-sm font-medium">
                        <TaglineText
                          parts={div.taglineParts}
                          surface="adaptive"
                        />
                      </p>
                      <p className="mt-2 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
                        {div.description}
                      </p>

                      {/* Clean Ruled Entity Index */}
                      <div className="mt-7 grid gap-x-8 border-t border-slate-200 pt-2 dark:border-slate-800 sm:grid-cols-2">
                        {div.entities.map((entity) => (
                          <DomainLink
                            key={entity.slug}
                            targetDomain={div.key}
                            path={entity.path}
                            serverHost={serverHost}
                            className="group flex items-center justify-between border-b border-slate-100 py-3 text-sm text-slate-700 transition-colors hover:text-[#0F172A] dark:border-slate-800/80 dark:text-slate-300 dark:hover:text-white"
                          >
                            <span className="font-medium group-hover:underline group-hover:underline-offset-4">
                              {entity.name}
                            </span>
                            <span className="font-mono text-xs text-slate-400 group-hover:text-[#6366F1]">
                              {entity.path}
                            </span>
                          </DomainLink>
                        ))}
                      </div>

                      <div className="mt-6">
                        <DomainLink
                          targetDomain={div.key}
                          serverHost={serverHost}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F172A] transition-colors hover:text-[#6366F1] dark:text-white dark:hover:text-[#6366F1]"
                        >
                          <span>Open {div.fqdn}</span>
                          <ArrowUpRight className="h-4 w-4" />
                        </DomainLink>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Multi-Domain Architecture Explorer */}
      <section
        id="architecture-section"
        className="border-b border-slate-200 bg-slate-50 py-20 dark:border-slate-800 dark:bg-[#0F172A]/40 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="mb-10 max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-wider text-[#6366F1]">
                Domain Architecture
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white sm:text-4xl">
                How {ROOT_DOMAIN} structures subdomains and operating units.
              </h2>
              <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
                Select a subdomain on the left to inspect its dedicated route
                and operating entities.
              </p>
            </div>
          </Reveal>

          <Reveal delayMs={80}>
            <ArchitectureExplorer serverHost={serverHost} />
          </Reveal>
        </div>
      </section>

      {/* Brand Identity System Specimen */}
      <section
        id="brand-section"
        className="border-b border-slate-200 bg-white py-20 dark:border-slate-800 dark:bg-[#0B1120] sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Left Intro Column */}
            <div className="lg:col-span-4">
              <Reveal>
                <p className="font-mono text-xs uppercase tracking-wider text-[#6366F1]">
                  Brand System · v1.0
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
                  A single brand, consistently expressed.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Every division inherits the same locked vector mark,
                  digital-first colour proportions, and Sora + Inter typographic
                  hierarchy.
                </p>
              </Reveal>
            </div>

            {/* Right Specification Specimen */}
            <div className="space-y-14 lg:col-span-8">
              {/* 3 Principles */}
              <Reveal>
                <div className="grid gap-8 border-t border-slate-200 pt-8 dark:border-slate-800 sm:grid-cols-3">
                  {BRAND_PILLARS.map((pillar) => (
                    <div key={pillar.code}>
                      <p className="font-mono text-[11px] font-semibold text-[#6366F1]">
                        {pillar.code}
                      </p>
                      <h3 className="mt-2 font-display text-base font-bold text-[#0F172A] dark:text-white">
                        {pillar.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {pillar.description}
                      </p>
                    </div>
                  ))}
                </div>
              </Reveal>

              {/* True Proportional 60 / 30 / 10 Color Bar */}
              <Reveal>
                <div className="border-t border-slate-200 pt-8 dark:border-slate-800">
                  <div className="flex items-baseline justify-between">
                    <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-white">
                      Digital-First Palette (60 / 30 / 10)
                    </h3>
                    <span className="font-mono text-xs text-slate-400">
                      Recommended composition
                    </span>
                  </div>

                  <div className="mt-4 grid h-14 w-full grid-cols-[6fr_3fr_1fr] overflow-hidden rounded-sm border border-slate-200 dark:border-slate-700">
                    <div
                      className="flex items-end bg-[#0F172A] p-2.5 font-mono text-xs font-semibold text-white"
                      title="Midnight Slate 60%"
                    >
                      60%
                    </div>
                    <div
                      className="flex items-end bg-white p-2.5 font-mono text-xs font-semibold text-[#0F172A]"
                      title="Pure White 30%"
                    >
                      30%
                    </div>
                    <div
                      className="flex items-end bg-[#6366F1] p-2.5 font-mono text-xs font-semibold text-white"
                      title="Royal Indigo 10%"
                    >
                      10%
                    </div>
                  </div>

                  <div className="mt-6 grid gap-6 sm:grid-cols-3">
                    {BRAND_TOKENS.map((token) => (
                      <div key={token.name}>
                        <p className="font-display text-sm font-semibold text-[#0F172A] dark:text-white">
                          {token.name}
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                          {token.hex} · {token.rgb}
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {token.role}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>

              {/* Approved Lockup Matrix */}
              <Reveal>
                <div className="border-t border-slate-200 pt-8 dark:border-slate-800">
                  <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-white">
                    Four Approved Configurations
                  </h3>
                  <div className="mt-4 grid overflow-hidden rounded-md border border-slate-800 bg-[#0F172A] sm:grid-cols-2">
                    {LOGO_CONFIGURATIONS.map((cfg, idx) => (
                      <div
                        key={cfg.id}
                        className={`flex flex-col justify-between p-6 ${
                          idx % 2 === 0 ? "sm:border-r sm:border-slate-800" : ""
                        } ${idx < 2 ? "border-b border-slate-800" : ""}`}
                      >
                        <div className="flex h-28 items-center justify-center">
                          <OfficialLogo
                            brand="group"
                            layout={cfg.layout}
                            surface="dark"
                            className={
                              cfg.layout.startsWith("stacked")
                                ? "h-20 w-auto"
                                : "h-10 w-auto"
                            }
                          />
                        </div>
                        <div className="mt-4 border-t border-slate-800/80 pt-3">
                          <p className="font-mono text-[11px] text-[#6366F1]">
                            {cfg.id}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-300">
                            {cfg.useCase}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>

              {/* Construction & Reproduction Ledgers */}
              <Reveal>
                <div className="grid gap-10 border-t border-slate-200 pt-8 dark:border-slate-800 sm:grid-cols-2">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-white">
                      Construction &amp; Typography
                    </h3>
                    <dl className="mt-4 divide-y divide-slate-100 text-xs dark:divide-slate-800">
                      <div className="flex justify-between py-2.5">
                        <dt className="text-slate-500 dark:text-slate-400">
                          Visible Mark Height (H)
                        </dt>
                        <dd className="font-mono text-[#0F172A] dark:text-slate-200">
                          369.9 units (≈ 2.65H wide)
                        </dd>
                      </div>
                      <div className="flex justify-between py-2.5">
                        <dt className="text-slate-500 dark:text-slate-400">
                          Clear Space &amp; Gaps
                        </dt>
                        <dd className="font-mono text-[#0F172A] dark:text-slate-200">
                          0.25H margin · 0.14H gap
                        </dd>
                      </div>
                      <div className="flex justify-between py-2.5">
                        <dt className="text-slate-500 dark:text-slate-400">
                          Display Typeface
                        </dt>
                        <dd className="font-mono text-[#0F172A] dark:text-slate-200">
                          Sora 500 / 600 / 700
                        </dd>
                      </div>
                      <div className="flex justify-between py-2.5">
                        <dt className="text-slate-500 dark:text-slate-400">
                          Body &amp; UI Typeface
                        </dt>
                        <dd className="font-mono text-[#0F172A] dark:text-slate-200">
                          Inter 400 / 600
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div>
                    <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-white">
                      Minimum Reproduction Widths
                    </h3>
                    <dl className="mt-4 divide-y divide-slate-100 text-xs dark:divide-slate-800">
                      {REPRODUCTION_MINIMUMS.map((item) => (
                        <div
                          key={item.config}
                          className="flex justify-between py-2.5"
                        >
                          <dt className="text-slate-500 dark:text-slate-400">
                            {item.config}
                          </dt>
                          <dd className="font-mono text-[#0F172A] dark:text-slate-200">
                            {item.width}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Direct Inquiry Gateway */}
      <section
        id="contact-section"
        className="bg-slate-50 py-20 dark:bg-[#0F172A]/40 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <Reveal>
                <p className="font-mono text-xs uppercase tracking-wider text-[#6366F1]">
                  Contact
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
                  Connect with YHK Group or an operating division.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  Submit a single brief and we route it directly to the Studio,
                  Digital, Commerce, or Ventures team best suited to help.
                </p>

                <div className="mt-8 divide-y divide-slate-200 border-t border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                  {DIVISIONS.map((div) => (
                    <div
                      key={div.key}
                      className="flex items-center justify-between py-3 text-xs"
                    >
                      <span className="font-medium text-[#0F172A] dark:text-slate-200">
                        {div.name}
                      </span>
                      <span className="font-mono text-slate-500 dark:text-slate-400">
                        {div.fqdn}
                      </span>
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>

            <div className="lg:col-span-7">
              <Reveal delayMs={80}>
                <InquiryRouterForm />
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter serverHost={serverHost} activeDomain="root" />
    </div>
  );
}
