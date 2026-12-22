import React from "react";
import type { Metadata } from "next";
import { DnsManagerClient } from "@/components/admin/DnsManagerClient";

export const metadata: Metadata = {
  title: "DNS Records Manager · Admin",
  description: "Protected administrator DNS and mail records manager for YHK Group.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminDnsPage() {
  return <DnsManagerClient />;
}
