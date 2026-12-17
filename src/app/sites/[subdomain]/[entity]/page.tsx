import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  DIVISIONS,
  getDivisionByKey,
  getEntityBySlug,
} from "@/config/domains";
import { EntityDetailView } from "@/components/pages/EntityDetailView";

interface EntityPageProps {
  params: Promise<{ subdomain: string; entity: string }>;
}

export function generateStaticParams() {
  return DIVISIONS.flatMap((div) =>
    div.entities.map((entity) => ({
      subdomain: div.key,
      entity: entity.slug,
    }))
  );
}

export async function generateMetadata({
  params,
}: EntityPageProps): Promise<Metadata> {
  const { subdomain, entity: entitySlug } = await params;
  const division = getDivisionByKey(subdomain);
  if (!division) return { title: "Entity Not Found" };
  const entity = getEntityBySlug(division.key, entitySlug);
  if (!entity) return { title: "Entity Not Found" };

  return {
    title: `${entity.name} · ${division.name}`,
    description: entity.summary,
    alternates: {
      canonical: `https://${division.fqdn}${entity.path}`,
    },
    openGraph: {
      url: `https://${division.fqdn}${entity.path}`,
      title: `${entity.name} · ${division.name}`,
      description: entity.summary,
      images: [
        {
          url: entity.coverImage,
          alt: entity.imageAlt,
        },
      ],
    },
  };
}

export default async function EntityPage({ params }: EntityPageProps) {
  const { subdomain, entity: entitySlug } = await params;
  const division = getDivisionByKey(subdomain);

  if (!division) {
    notFound();
  }

  const entity = getEntityBySlug(division.key, entitySlug);
  if (!entity) {
    notFound();
  }

  return (
    <EntityDetailView division={division} entity={entity} serverHost={null} />
  );
}
