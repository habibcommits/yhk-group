import React from "react";
import type { Metadata } from "next";
import { listCategories, listProducts } from "@/lib/ecommerce/repository";
import { StorefrontClient } from "@/components/ecommerce/StorefrontClient";
import { ECOMMERCE_DOMAIN } from "@/lib/domain-routing";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: {
    canonical: `https://${ECOMMERCE_DOMAIN}/`,
  },
};

export default async function EcommerceHomePage() {
  const [categories, products] = await Promise.all([
    listCategories(true),
    listProducts({ onlyActive: true, sort: "featured" }),
  ]);

  return (
    <StorefrontClient
      initialCategories={categories}
      initialProducts={products}
    />
  );
}
