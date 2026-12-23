import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/admin-auth";
import { getDashboardOverview } from "@/lib/ecommerce/repository";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = getAuthenticatedAdmin(request);
  if (!auth.valid) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const overview = await getDashboardOverview();
    return NextResponse.json({ ok: true, overview });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load dashboard overview.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
