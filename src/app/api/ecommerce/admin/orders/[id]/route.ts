import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/admin-auth";
import { updateOrderStatus } from "@/lib/ecommerce/repository";
import type { OrderStatus, PaymentStatus } from "@/lib/ecommerce/types";

export const dynamic = "force-dynamic";

const VALID_ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];
const VALID_PAYMENT_STATUSES: PaymentStatus[] = ["pending", "paid", "refunded"];

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = getAuthenticatedAdmin(request);
  if (!auth.valid) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const body = await request.json();
    const orderStatus = VALID_ORDER_STATUSES.includes(body?.orderStatus)
      ? (body.orderStatus as OrderStatus)
      : undefined;
    const paymentStatus = VALID_PAYMENT_STATUSES.includes(body?.paymentStatus)
      ? (body.paymentStatus as PaymentStatus)
      : undefined;

    if (!orderStatus && !paymentStatus) {
      return NextResponse.json(
        { error: "Provide a valid orderStatus or paymentStatus." },
        { status: 400 }
      );
    }

    const order = await updateOrderStatus(id, { orderStatus, paymentStatus });
    return NextResponse.json({ ok: true, order });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update order.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
