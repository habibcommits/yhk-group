"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { StoreHeader } from "@/components/ecommerce/StoreHeader";
import { StoreFooter } from "@/components/ecommerce/StoreFooter";
import { useCart } from "@/components/ecommerce/CartContext";
import { formatCurrency, type ProductDto } from "@/lib/ecommerce/types";
import { buildEcommerceHref } from "@/lib/domain-routing";

interface ProductDetailClientProps {
  product: ProductDto;
  related: ProductDto[];
}

export function ProductDetailClient({
  product,
  related,
}: ProductDetailClientProps) {
  const { addItem } = useCart();
  const [host, setHost] = useState<string | null>(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setHost(window.location.host);
    }
  }, []);

  const images =
    product.images.length > 0 ? product.images : ["/images/commerce-hero.jpg"];
  const outOfStock = product.stock <= 0;
  const storeHref = buildEcommerceHref("/", host);

  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-[#0F172A] transition-colors duration-200 dark:bg-[#0B1120] dark:text-white">
      <StoreHeader />

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center gap-2 font-mono text-xs text-slate-500 dark:text-slate-400">
          <Link
            href={storeHref}
            className="inline-flex items-center gap-1 hover:text-[#0F172A] dark:hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Catalog</span>
          </Link>
          <span>/</span>
          <span>{product.categoryName}</span>
          <span>/</span>
          <span className="text-[#0F172A] dark:text-white">{product.title}</span>
        </div>

        <div className="grid gap-12 lg:grid-cols-12">
          {/* Gallery */}
          <div className="space-y-4 lg:col-span-7">
            <div className="overflow-hidden rounded-md border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
              <div className="relative aspect-[4/3] w-full">
                <img
                  src={images[activeImageIdx] || images[0]}
                  alt={product.title}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            {images.length > 1 && (
              <div className="flex flex-wrap gap-3">
                {images.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`overflow-hidden rounded-sm border transition-colors ${
                      idx === activeImageIdx
                        ? "border-[#6366F1] ring-1 ring-[#6366F1]"
                        : "border-slate-200 opacity-75 hover:opacity-100 dark:border-slate-800"
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${product.title} view ${idx + 1}`}
                      className="h-16 w-20 object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="lg:col-span-5">
            <div className="flex items-center justify-between font-mono text-xs text-slate-500 dark:text-slate-400">
              <span>{product.categoryName}</span>
              <span>SKU: {product.sku}</span>
            </div>

            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
              {product.title}
            </h1>

            <div className="mt-5 flex items-baseline gap-3 font-mono">
              <span className="text-2xl font-bold text-[#0F172A] dark:text-white">
                {formatCurrency(product.price)}
              </span>
              {product.compareAtPrice &&
                product.compareAtPrice > product.price && (
                  <span className="text-sm text-slate-400 line-through">
                    {formatCurrency(product.compareAtPrice)}
                  </span>
                )}
            </div>

            <p className="mt-6 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {product.description}
            </p>

            {/* Stock & Controls */}
            <div className="mt-8 space-y-4 border-t border-slate-200 pt-6 dark:border-slate-800">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-500 dark:text-slate-400">
                  Availability
                </span>
                <span
                  className={`font-mono font-semibold ${
                    outOfStock
                      ? "text-red-500"
                      : "text-emerald-600 dark:text-emerald-400"
                  }`}
                >
                  {outOfStock
                    ? "Out of stock"
                    : `${product.stock} units available`}
                </span>
              </div>

              <div className="flex items-center gap-4">
                <div className="inline-flex items-center rounded-md border border-slate-300 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="px-3 py-2.5 text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="px-4 font-mono text-sm font-medium">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQty((q) => Math.min(product.stock || 99, q + 1))
                    }
                    aria-label="Increase quantity"
                    className="px-3 py-2.5 text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={() => addItem(product, qty)}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-[#6366F1] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#4F46E5] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>{outOfStock ? "Out of stock" : "Add to cart"}</span>
                </button>
              </div>
            </div>

            <ul className="mt-8 space-y-2.5 border-t border-slate-200 pt-6 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
              <li className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-[#6366F1]" />
                <span>Cash on Delivery &amp; Direct Bank Transfer accepted</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-[#6366F1]" />
                <span>Free standard shipping on orders over $150</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-20 border-t border-slate-200 pt-12 dark:border-slate-800">
            <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-white">
              More in {product.categoryName}
            </h2>
            <div className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => (
                <Link
                  key={item.id}
                  href={buildEcommerceHref(`/product/${item.slug}`, host)}
                  className="group block"
                >
                  <div className="overflow-hidden rounded-md border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
                    <div className="aspect-[4/5] w-full overflow-hidden">
                      <img
                        src={item.images[0] || "/images/commerce-hero.jpg"}
                        alt={item.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                  </div>
                  <p className="mt-3 font-display text-sm font-semibold text-[#0F172A] group-hover:text-[#6366F1] dark:text-white">
                    {item.title}
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                    {formatCurrency(item.price)}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      <StoreFooter />
    </div>
  );
}
