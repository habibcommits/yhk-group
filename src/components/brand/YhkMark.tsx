import React from "react";

interface YhkMarkProps {
  className?: string;
  inverted?: boolean;
}

/**
 * Official YHK interconnected master vector mark.
 * Exact master path coordinates from YHK_Brand_Identity_Manual_v1.0.
 * Midnight Slate (#0F172A) or Pure White (#FFFFFF) + Royal Indigo (#6366F1).
 */
export function YhkMark({
  className = "h-8 w-auto",
  inverted = false,
}: YhkMarkProps) {
  const foreground = inverted ? "#FFFFFF" : "#0F172A";

  return (
    <svg
      viewBox="0 0 1163.35 554.85"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="YHK"
    >
      <g transform="translate(-45.025 -340.225)">
        <path
          fill="#6366F1"
          d="M 137.5,432.7 H 259.0 L 349.6,550.8 L 420.5,460.0 C 434.4,442.5 450.5,432.7 473.0,432.7 H 604.1 C 570.0,441.0 544.0,458.0 521.0,482.0 C 491.0,515.0 454.0,564.0 422.0,603.0 C 405.0,624.0 398.5,642.0 398.5,667.0 V 802.6 H 301.6 V 636.4 Z"
        />
        <path
          fill={foreground}
          d="M 137.5,432.7 H 259.0 L 405.9,623.7 C 400.5,638.0 398.5,651.0 398.5,667.0 V 802.6 H 301.6 V 636.4 Z"
        />
        <path
          fill="#6366F1"
          d="M 599.0,444.8 V 562.8 H 715.6 V 432.7 H 818.7 V 578.0 L 741.2,659.4 C 717.0,686.6 701.4,713.3 692.8,749.0 V 642.7 H 549.7 V 802.6 H 449.7 V 592.9 L 498.0,530.0 C 536.3,481.0 564.9,453.5 599.0,444.8 Z"
        />
        <path
          fill={foreground}
          d="M 968.0,432.7 H 1115.9 L 930.9,617.0 L 1099.9,802.6 H 965.7 L 850.0,669.1 C 829.2,690.4 818.8,707.4 818.8,734.0 V 802.6 H 695.9 C 695.9,747.0 719.1,705.0 748.8,671.3 L 796.0,622.0 Z"
        />
      </g>
    </svg>
  );
}
