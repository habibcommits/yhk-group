import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductBySlug, listProducts } from "@/lib/ecommerce/repository";
import { ProductDetailClient } from "@/components/ecommerce/ProductDetailClient";
import { ECOMMERCE_DOMAIN } from "@/lib/domain-routing";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product Not Found" };

  return {
    title: product.title,
    description: product.description,
    alternates: {
      canonical: `https://${ECOMMERCE_DOMAIN}/product/${product.slug}`,
    },
    openGraph: {
      title: product.title,
      description: product.description,
      images: product.images[0] ? [{ url: product.images[0] }] : undefined,
    },
  };
}

export default async function EcommerceProductPage({
  params,
}: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product || product.status !== "active") {
    notFound();
  }

  const categoryProducts = await listProducts({
    onlyActive: true,
    categorySlug: product.categorySlug,
  });
  const related = categoryProducts
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  return <ProductDetailClient product={product} related={related} />;
}
