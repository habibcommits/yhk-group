import React from "react";
import type { BrandKey, LogoLayout } from "@/config/domains";

interface OfficialLogoProps {
  brand: BrandKey;
  layout?: LogoLayout;
  surface?: "dark" | "light" | "adaptive";
  className?: string;
  alt?: string;
}

const BRAND_FOLDER: Record<Exclude<BrandKey, "ventures">, string> = {
  group: "YHK_Group",
  studio: "YHK_Studio",
  digital: "YHK_Digital",
  commerce: "YHK_Commerce",
};

const BRAND_ALT: Record<BrandKey, string> = {
  group: "YHK Group — Ideas. Innovation. Impact.",
  studio: "YHK Studio — Create. Connect. Convert.",
  digital: "YHK Digital — Imagine. Create. Inspire.",
  commerce: "YHK Commerce — Discover. Shop. Experience.",
  ventures: "YHK Ventures — New Projects. Partnerships. Growth.",
};

function VenturesInlineMark({
  surface,
  className,
}: {
  surface: "dark" | "light" | "adaptive";
  className: string;
}) {
  const pathFill =
    surface === "dark"
      ? "fill-white"
      : surface === "light"
      ? "fill-[#0F172A]"
      : "fill-[#0F172A] dark:fill-white";
  const textColor =
    surface === "dark"
      ? "text-white"
      : surface === "light"
      ? "text-[#0F172A]"
      : "text-[#0F172A] dark:text-white";

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        viewBox="0 0 1163.35 554.85"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-auto shrink-0"
        role="img"
        aria-label="YHK Ventures"
      >
        <g transform="translate(-45.025 -340.225)">
          <path
            fill="#6366F1"
            d="M 137.5,432.7 H 259.0 L 349.6,550.8 L 420.5,460.0 C 434.4,442.5 450.5,432.7 473.0,432.7 H 604.1 C 570.0,441.0 544.0,458.0 521.0,482.0 C 491.0,515.0 454.0,564.0 422.0,603.0 C 405.0,624.0 398.5,642.0 398.5,667.0 V 802.6 H 301.6 V 636.4 Z"
          />
          <path
            className={pathFill}
            d="M 137.5,432.7 H 259.0 L 405.9,623.7 C 400.5,638.0 398.5,651.0 398.5,667.0 V 802.6 H 301.6 V 636.4 Z"
          />
          <path
            fill="#6366F1"
            d="M 599.0,444.8 V 562.8 H 715.6 V 432.7 H 818.7 V 578.0 L 741.2,659.4 C 717.0,686.6 701.4,713.3 692.8,749.0 V 642.7 H 549.7 V 802.6 H 449.7 V 592.9 L 498.0,530.0 C 536.3,481.0 564.9,453.5 599.0,444.8 Z"
          />
          <path
            className={pathFill}
            d="M 968.0,432.7 H 1115.9 L 930.9,617.0 L 1099.9,802.6 H 965.7 L 850.0,669.1 C 829.2,690.4 818.8,707.4 818.8,734.0 V 802.6 H 695.9 C 695.9,747.0 719.1,705.0 748.8,671.3 L 796.0,622.0 Z"
          />
        </g>
      </svg>
      <span
        className={`font-display text-sm font-semibold uppercase tracking-[0.19em] ${textColor}`}
      >
        VENTURES
      </span>
    </span>
  );
}

/**
 * Renders the approved official SVG lockups from /public/logos without distorting proportions.
 * - surface="dark": *_tdark.svg (Pure White + Royal Indigo)
 * - surface="light": *_tlight.svg (Midnight Slate + Royal Indigo)
 * - surface="adaptive": switches automatically with html.dark via CSS (zero flicker)
 */
export function OfficialLogo({
  brand,
  layout = "horizontal",
  surface = "dark",
  className = "h-8 w-auto",
  alt,
}: OfficialLogoProps) {
  if (brand === "ventures") {
    return <VenturesInlineMark surface={surface} className={className} />;
  }

  const folder = BRAND_FOLDER[brand];
  const label = alt ?? BRAND_ALT[brand];
  const lightSrc = `/logos/${folder}/${layout}/${folder}_${layout}_tlight.svg`;
  const darkSrc = `/logos/${folder}/${layout}/${folder}_${layout}_tdark.svg`;

  if (surface === "adaptive") {
    return (
      <>
        <img
          src={lightSrc}
          alt={label}
          className={`object-contain select-none dark:hidden ${className}`}
          draggable={false}
        />
        <img
          src={darkSrc}
          alt={label}
          className={`hidden object-contain select-none dark:block ${className}`}
          draggable={false}
        />
      </>
    );
  }

  return (
    <img
      src={surface === "dark" ? darkSrc : lightSrc}
      alt={label}
      className={`object-contain select-none ${className}`}
      draggable={false}
    />
  );
}
