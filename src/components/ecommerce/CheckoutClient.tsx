"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { StoreHeader } from "@/components/ecommerce/StoreHeader";
import { StoreFooter } from "@/components/ecommerce/StoreFooter";
import { useCart } from "@/components/ecommerce/CartContext";
import {
  formatCurrency,
  type OrderDto,
  type PaymentMethod,
} from "@/lib/ecommerce/types";
import { buildEcommerceHref } from "@/lib/domain-routing";

export function CheckoutClient() {
  const { items, subtotal, clearCart } = useCart();
  const [host, setHost] = useState<string | null>(null);

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderDto | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setHost(window.location.host);
    }
  }, []);

  const shippingFee = subtotal === 0 || subtotal >= 150 ? 0 : 12;
  const total = subtotal + shippingFee;
  const storeHref = buildEcommerceHref("/", host);

  async function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/ecommerce/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress: { line1, city, postalCode, country },
          paymentMethod,
          notes,
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to complete checkout.");
      } else {
        setConfirmedOrder(data.order);
        clearCart();
      }
    } catch {
      setError("Network error while submitting your order.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50 text-[#0F172A] transition-colors duration-200 dark:bg-[#0B1120] dark:text-white">
      <StoreHeader />

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <Link
          href={storeHref}
          className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-500 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Continue shopping</span>
        </Link>

        {confirmedOrder ? (
          <div className="mt-8 rounded-md border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-[#0F172A]">
            <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              <span>Order Confirmed</span>
            </div>
            <h1 className="mt-2 font-display text-3xl font-bold text-[#0F172A] dark:text-white">
              Thank you, {confirmedOrder.customerName}.
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Your order{" "}
              <span className="font-mono font-semibold text-[#0F172A] dark:text-white">
                {confirmedOrder.orderNumber}
              </span>{" "}
              has been saved and is now{" "}
              <span className="font-mono">{confirmedOrder.orderStatus}</span>.
            </p>

            {confirmedOrder.paymentMethod === "bank_transfer" && (
              <div className="mt-6 rounded-md border border-indigo-200 bg-indigo-50/70 p-4 text-xs leading-relaxed text-[#0F172A] dark:border-[#6366F1]/40 dark:bg-[#6366F1]/15 dark:text-slate-200">
                <p className="font-semibold">Bank Transfer Instructions</p>
                <p className="mt-1">
                  Please include order reference{" "}
                  <span className="font-mono font-semibold">
                    {confirmedOrder.orderNumber}
                  </span>{" "}
                  when sending payment. Our fulfillment desk will confirm receipt
                  by email ({confirmedOrder.customerEmail}).
                </p>
              </div>
            )}

            <div className="mt-8 divide-y divide-slate-100 border-t border-slate-200 dark:divide-slate-800 dark:border-slate-800">
              {confirmedOrder.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <span>
                    {item.title} × {item.quantity}
                  </span>
                  <span className="font-mono">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between py-3 text-sm font-bold">
                <span>Total</span>
                <span className="font-mono">
                  {formatCurrency(confirmedOrder.total)}
                </span>
              </div>
            </div>

            <Link
              href={storeHref}
              className="mt-8 inline-flex items-center rounded-md bg-[#0F172A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#6366F1] dark:bg-white dark:text-[#0F172A]"
            >
              Return to catalog
            </Link>
          </div>
        ) : items.length === 0 ? (
          <div className="mt-8 rounded-md border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-[#0F172A]">
            <h1 className="font-display text-2xl font-bold">
              Your cart is empty
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Add items from the catalog before checking out.
            </p>
            <Link
              href={storeHref}
              className="mt-6 inline-flex rounded-md bg-[#6366F1] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4F46E5]"
            >
              Browse catalog
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-10 lg:grid-cols-12">
            {/* Checkout Form */}
            <form
              onSubmit={handlePlaceOrder}
              className="space-y-6 rounded-md border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0F172A] sm:p-8 lg:col-span-7"
            >
              <h1 className="font-display text-2xl font-bold">Checkout</h1>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#0B1120]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="alex@company.com"
                    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#0B1120]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+1 555 234 5678"
                    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#0B1120]"
                  />
                </div>
              </div>

              <div className="space-y-4 border-t border-slate-100 pt-5 dark:border-slate-800">
                <h2 className="font-display text-sm font-bold">
                  Shipping Address
                </h2>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Street Address
                  </label>
                  <input
                    type="text"
                    required
                    value={line1}
                    onChange={(e) => setLine1(e.target.value)}
                    placeholder="120 Mercer St, Suite 4B"
                    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#0B1120]"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      City
                    </label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#0B1120]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Postal Code
                    </label>
                    <input
                      type="text"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#0B1120]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Country
                    </label>
                    <input
                      type="text"
                      required
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#0B1120]"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3 border-t border-slate-100 pt-5 dark:border-slate-800">
                <h2 className="font-display text-sm font-bold">
                  Payment Method
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("cod")}
                    className={`rounded-md border p-3.5 text-left transition-colors ${
                      paymentMethod === "cod"
                        ? "border-[#6366F1] bg-indigo-50/60 dark:bg-[#6366F1]/15"
                        : "border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    <p className="text-xs font-semibold">
                      Cash on Delivery (COD)
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      Pay upon parcel arrival
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("bank_transfer")}
                    className={`rounded-md border p-3.5 text-left transition-colors ${
                      paymentMethod === "bank_transfer"
                        ? "border-[#6366F1] bg-indigo-50/60 dark:bg-[#6366F1]/15"
                        : "border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    <p className="text-xs font-semibold">Bank Transfer</p>
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      Direct invoice settlement
                    </p>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Delivery Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#0B1120]"
                />
              </div>

              {error && (
                <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-300">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-md bg-[#6366F1] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#4F46E5] disabled:opacity-60"
              >
                {submitting
                  ? "Placing Order..."
                  : `Place Order · ${formatCurrency(total)}`}
              </button>
            </form>

            {/* Summary Sidebar */}
            <aside className="h-fit rounded-md border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0F172A] lg:col-span-5">
              <h2 className="font-display text-base font-bold">
                Order Summary
              </h2>
              <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                {items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-12 w-12 shrink-0 rounded-sm border border-slate-200 object-cover dark:border-slate-800"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {item.title}
                        </p>
                        <p className="font-mono text-xs text-slate-500">
                          Qty {item.quantity}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-xs font-semibold">
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm dark:border-slate-800">
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>Subtotal</span>
                  <span className="font-mono">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>Shipping</span>
                  <span className="font-mono">
                    {shippingFee === 0 ? "Free" : formatCurrency(shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-100 pt-2 font-bold dark:border-slate-800">
                  <span>Total</span>
                  <span className="font-mono">{formatCurrency(total)}</span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>

      <StoreFooter />
    </div>
  );
}
