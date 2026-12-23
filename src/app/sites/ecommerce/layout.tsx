import React from "react";
import type { Metadata } from "next";
import { CartProvider } from "@/components/ecommerce/CartContext";
import { CartDrawer } from "@/components/ecommerce/CartDrawer";
import { ECOMMERCE_DOMAIN } from "@/lib/domain-routing";

export const metadata: Metadata = {
  title: {
    default: `YHK Store · ${ECOMMERCE_DOMAIN}`,
    template: "%s · YHK Store",
  },
  description:
    "Curated private-label apparel, workspace hardware, stationery, and creator tools.",
};

export default function EcommerceLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <CartProvider>
      {children}
      <CartDrawer />
    </CartProvider>
  );
}
