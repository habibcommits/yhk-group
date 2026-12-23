import React from "react";
import type { Metadata } from "next";
import { AdminPortalClient } from "@/components/ecommerce/AdminPortalClient";

export const metadata: Metadata = {
  title: "Admin Dashboard · YHK Store",
  description:
    "Protected e-commerce admin console for categories, products, ImageKit uploads, and orders.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function EcommerceAdminPage() {
  return <AdminPortalClient />;
}
