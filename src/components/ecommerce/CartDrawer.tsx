"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Minus, Plus, Trash2, X, ArrowRight } from "lucide-react";
import { useCart } from "@/components/ecommerce/CartContext";
import { formatCurrency } from "@/lib/ecommerce/types";
import { buildEcommerceHref } from "@/lib/domain-routing";

export function CartDrawer() {
  const {
    items,
    drawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    subtotal,
  } = useCart();
  const [host, setHost] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setHost(window.location.host);
    }
  }, []);

  if (!drawerOpen) return null;

  const shippingFee = subtotal === 0 || subtotal >= 150 ? 0 : 12;
  const freeShippingRemaining = Math.max(0, 150 - subtotal);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        onClick={closeDrawer}
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
        aria-hidden="true"
      />

      {/* Panel */}
      <aside
        aria-label="Shopping cart"
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white text-[#0F172A] shadow-2xl dark:border-slate-800 dark:bg-[#0F172A] dark:text-white"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <h2 className="font-display text-base font-bold">Shopping Cart</h2>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close cart"
            className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#0F172A] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Free Shipping Notice */}
        <div className="border-b border-slate-100 bg-slate-50 px-6 py-2.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-[#0B1120] dark:text-slate-300">
          {freeShippingRemaining === 0 && subtotal > 0 ? (
            <span>You qualify for complimentary shipping.</span>
          ) : (
            <span>
              Add {formatCurrency(freeShippingRemaining)} more for complimentary
              shipping ($150+).
            </span>
          )}
        </div>

        {/* Line Items */}
        <div className="flex-1 divide-y divide-slate-100 overflow-y-auto px-6 dark:divide-slate-800">
          {items.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-500 dark:text-slate-400">
              Your cart is currently empty.
            </div>
          ) : (
            items.map((item) => (
              <div key={item.productId} className="flex gap-4 py-5">
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-20 w-20 shrink-0 rounded-sm border border-slate-200 object-cover dark:border-slate-800"
                />
                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={buildEcommerceHref(`/product/${item.slug}`, host)}
                      onClick={closeDrawer}
                      className="truncate font-display text-sm font-semibold hover:text-[#6366F1]"
                    >
                      {item.title}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      aria-label={`Remove ${item.title}`}
                      className="text-slate-400 hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="mt-2 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-md border border-slate-200 dark:border-slate-700">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.productId, item.quantity - 1)
                        }
                        aria-label="Decrease quantity"
                        className="px-2 py-1 text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="px-2.5 font-mono text-xs">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.productId, item.quantity + 1)
                        }
                        aria-label="Increase quantity"
                        className="px-2 py-1 text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    <span className="font-mono text-xs font-semibold">
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Totals */}
        {items.length > 0 && (
          <div className="border-t border-slate-200 p-6 dark:border-slate-800">
            <div className="space-y-2 text-sm">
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
              <div className="flex justify-between border-t border-slate-100 pt-2 font-semibold dark:border-slate-800">
                <span>Estimated Total</span>
                <span className="font-mono">
                  {formatCurrency(subtotal + shippingFee)}
                </span>
              </div>
            </div>

            <Link
              href={buildEcommerceHref("/checkout", host)}
              onClick={closeDrawer}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-md bg-[#6366F1] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#4F46E5]"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
