import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DIVISIONS, getDivisionByKey } from "@/config/domains";
import { DivisionLandingView } from "@/components/pages/DivisionLandingView";

interface SubdomainPageProps {
  params: Promise<{ subdomain: string }>;
}

export function generateStaticParams() {
  return DIVISIONS.map((div) => ({ subdomain: div.key }));
}

export async function generateMetadata({
  params,
}: SubdomainPageProps): Promise<Metadata> {
  const { subdomain } = await params;
  const division = getDivisionByKey(subdomain);
  if (!division) return { title: "Division Not Found" };

  return {
    title: `${division.name} (${division.fqdn})`,
    description: `${division.tagline} ${division.description}`,
    alternates: {
      canonical: `https://${division.fqdn}/`,
    },
    openGraph: {
      url: `https://${division.fqdn}/`,
      title: `${division.name} · ${division.tagline}`,
      description: division.description,
      images: [
        {
          url: division.coverImage,
          alt: division.imageAlt,
        },
      ],
    },
  };
}

export default async function SubdomainPage({ params }: SubdomainPageProps) {
  const { subdomain } = await params;
  const division = getDivisionByKey(subdomain);

  if (!division) {
    notFound();
  }

  return <DivisionLandingView division={division} serverHost={null} />;
}
