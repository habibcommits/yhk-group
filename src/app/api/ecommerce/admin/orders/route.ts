import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/admin-auth";
import { listOrders } from "@/lib/ecommerce/repository";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = getAuthenticatedAdmin(request);
  if (!auth.valid) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const status = request.nextUrl.searchParams.get("status") || undefined;
    const orders = await listOrders(status);
    return NextResponse.json({ ok: true, orders });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to list orders.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
