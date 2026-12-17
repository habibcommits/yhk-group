import React from "react";
import type { Metadata } from "next";
import { ROOT_DOMAIN } from "@/config/domains";
import { RootLandingView } from "@/components/pages/RootLandingView";

export const metadata: Metadata = {
  alternates: {
    canonical: `https://${ROOT_DOMAIN}/`,
  },
  openGraph: {
    url: `https://${ROOT_DOMAIN}/`,
    title: "YHK Group · Building Brands. Creating Opportunities.",
  },
};

export default function RootSitePage() {
  return <RootLandingView serverHost={null} />;
}
