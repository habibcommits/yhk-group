import { NextRequest, NextResponse } from "next/server";
import { createOrder } from "@/lib/ecommerce/repository";
import type { PaymentMethod } from "@/lib/ecommerce/types";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const customerName =
      typeof body?.customerName === "string" ? body.customerName.trim() : "";
    const customerEmail =
      typeof body?.customerEmail === "string" ? body.customerEmail.trim() : "";
    const customerPhone =
      typeof body?.customerPhone === "string" ? body.customerPhone.trim() : "";
    const line1 =
      typeof body?.shippingAddress?.line1 === "string"
        ? body.shippingAddress.line1.trim()
        : "";
    const city =
      typeof body?.shippingAddress?.city === "string"
        ? body.shippingAddress.city.trim()
        : "";
    const postalCode =
      typeof body?.shippingAddress?.postalCode === "string"
        ? body.shippingAddress.postalCode.trim()
        : "";
    const country =
      typeof body?.shippingAddress?.country === "string"
        ? body.shippingAddress.country.trim()
        : "";
    const paymentMethod: PaymentMethod =
      body?.paymentMethod === "bank_transfer" ? "bank_transfer" : "cod";
    const items = Array.isArray(body?.items) ? body.items : [];
    const notes = typeof body?.notes === "string" ? body.notes : "";

    if (
      !customerName ||
      !customerEmail ||
      !customerPhone ||
      !line1 ||
      !city ||
      !country
    ) {
      return NextResponse.json(
        { error: "Customer contact and shipping address fields are required." },
        { status: 400 }
      );
    }

    if (items.length === 0) {
      return NextResponse.json(
        { error: "Your cart is empty." },
        { status: 400 }
      );
    }

    const order = await createOrder({
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress: {
        line1,
        city,
        postalCode: postalCode || "00000",
        country,
      },
      paymentMethod,
      items,
      notes,
    });

    return NextResponse.json({ ok: true, order }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to place order.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
