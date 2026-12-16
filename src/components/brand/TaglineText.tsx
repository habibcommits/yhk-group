import React from "react";
import type { TaglineParts } from "@/config/domains";

interface TaglineTextProps {
  parts: TaglineParts;
  surface?: "dark" | "light" | "adaptive";
  className?: string;
}

/**
 * Brand Manual Colour Treatment C:
 * Neutral foreground for outer words; Royal Indigo (#6366F1) accent on the middle tagline word only.
 */
export function TaglineText({
  parts,
  surface = "light",
  className = "",
}: TaglineTextProps) {
  const neutralClass =
    surface === "dark"
      ? "text-white"
      : surface === "light"
      ? "text-[#0F172A]"
      : "text-[#0F172A] dark:text-white";

  return (
    <span className={`${neutralClass} ${className}`}>
      {parts.first}{" "}
      <span className="font-semibold text-[#6366F1]">{parts.middle}</span>{" "}
      {parts.last}
    </span>
  );
}
