"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, ShoppingBag } from "lucide-react";
import { StoreHeader } from "@/components/ecommerce/StoreHeader";
import { StoreFooter } from "@/components/ecommerce/StoreFooter";
import { useCart } from "@/components/ecommerce/CartContext";
import {
  formatCurrency,
  type CategoryDto,
  type ProductDto,
} from "@/lib/ecommerce/types";
import { buildEcommerceHref, ECOMMERCE_DOMAIN } from "@/lib/domain-routing";

interface StorefrontClientProps {
  initialCategories: CategoryDto[];
  initialProducts: ProductDto[];
}

export function StorefrontClient({
  initialCategories,
  initialProducts,
}: StorefrontClientProps) {
  const { addItem } = useCart();
  const [host, setHost] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<
    "featured" | "price_asc" | "price_desc" | "newest"
  >("featured");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setHost(window.location.host);
    }
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = initialProducts.filter((p) => {
      if (selectedCategory !== "all" && p.categorySlug !== selectedCategory) {
        return false;
      }
      if (q) {
        return (
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q)
        );
      }
      return true;
    });

    if (sortBy === "price_asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price_desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === "newest") {
      return [...list].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [initialProducts, selectedCategory, searchQuery, sortBy]);

  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-[#0F172A] transition-colors duration-200 dark:bg-[#0B1120] dark:text-white">
      <StoreHeader />

      {/* Storefront Hero */}
      <section className="border-b border-slate-800 bg-[#0F172A] text-white">
        <div className="mx-auto max-w-7xl px-4 pb-14 pt-14 sm:px-6 sm:pb-16 sm:pt-20 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <p className="font-mono text-xs uppercase tracking-widest text-slate-400">
                {ECOMMERCE_DOMAIN} · Flagship Store
              </p>
              <h1 className="mt-4 font-display text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl">
                Curated goods for work, studio, and everyday life.
              </h1>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-300">
                Private-label apparel, workspace hardware, stationery, and
                creator tools—sourced directly and shipped worldwide.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#catalog"
                  className="inline-flex items-center gap-2 rounded-md bg-[#6366F1] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#4F46E5]"
                >
                  <span>Shop catalog</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
                <Link
                  href={buildEcommerceHref("/checkout", host)}
                  className="text-sm font-medium text-slate-300 underline decoration-slate-600 underline-offset-4 transition-colors hover:text-white"
                >
                  View checkout
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-md border border-slate-800 bg-slate-900">
                <div className="relative aspect-[16/10] w-full">
                  <img
                    src="/images/commerce-hero.jpg"
                    alt="YHK Store featured retail collection"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Store Assurances Strip */}
        <div className="border-t border-slate-800">
          <div className="mx-auto grid max-w-7xl divide-y divide-slate-800 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="px-4 py-4 sm:px-6 lg:px-8">
              <p className="font-mono text-xs text-white">
                Complimentary Shipping
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                Free standard delivery on orders over $150
              </p>
            </div>
            <div className="px-4 py-4 sm:px-6 lg:px-8">
              <p className="font-mono text-xs text-white">Flexible Checkout</p>
              <p className="mt-0.5 text-xs text-slate-400">
                Cash on Delivery (COD) &amp; direct bank transfer
              </p>
            </div>
            <div className="px-4 py-4 sm:px-6 lg:px-8">
              <p className="font-mono text-xs text-white">Direct Fulfillment</p>
              <p className="mt-0.5 text-xs text-slate-400">
                Live inventory tracking &amp; order confirmation
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Directory */}
      <section className="border-b border-slate-200 bg-slate-50 py-12 dark:border-slate-800 dark:bg-[#0F172A]/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-white">
              Shop by Category
            </h2>
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className="font-mono text-xs text-[#6366F1] hover:underline"
            >
              View all ({initialProducts.length})
            </button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {initialCategories.map((cat) => {
              const active = selectedCategory === cat.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() =>
                    setSelectedCategory(active ? "all" : cat.slug)
                  }
                  className={`group flex items-center gap-4 rounded-md border p-3 text-left transition-colors ${
                    active
                      ? "border-[#6366F1] bg-indigo-50/60 dark:bg-[#6366F1]/15"
                      : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-[#0F172A] dark:hover:border-slate-700"
                  }`}
                >
                  <img
                    src={cat.imageUrl || "/images/commerce-hero.jpg"}
                    alt={cat.name}
                    className="h-14 w-14 shrink-0 rounded-sm border border-slate-200 object-cover dark:border-slate-700"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-semibold text-[#0F172A] dark:text-white">
                      {cat.name}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {cat.productCount ?? 0} items
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Catalog Section */}
      <section id="catalog" className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Filter & Search Bar */}
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800 md:flex-row md:items-center">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  selectedCategory === "all"
                    ? "bg-[#0F172A] text-white dark:bg-[#6366F1]"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                All
              </button>
              {initialCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    selectedCategory === cat.slug
                      ? "bg-[#0F172A] text-white dark:bg-[#6366F1]"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative sm:w-60">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products or SKU..."
                  className="w-full rounded-md border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs text-[#0F172A] focus:border-[#6366F1] focus:outline-none dark:border-slate-700 dark:bg-[#0F172A] dark:text-white"
                />
              </div>

              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as
                      | "featured"
                      | "price_asc"
                      | "price_desc"
                      | "newest"
                  )
                }
                aria-label="Sort products"
                className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-[#0F172A] focus:border-[#6366F1] focus:outline-none dark:border-slate-700 dark:bg-[#0F172A] dark:text-white"
              >
                <option value="featured">Featured</option>
                <option value="newest">Newest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="py-20 text-center text-sm text-slate-500 dark:text-slate-400">
              No products match your search or category filter.
            </div>
          ) : (
            <div className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => {
                const detailHref = buildEcommerceHref(
                  `/product/${product.slug}`,
                  host
                );
                const outOfStock = product.stock <= 0;
                return (
                  <article
                    key={product.id}
                    className="group flex flex-col justify-between"
                  >
                    <div>
                      <Link
                        href={detailHref}
                        className="block overflow-hidden rounded-md border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900"
                      >
                        <div className="relative aspect-[4/5] w-full overflow-hidden">
                          <img
                            src={
                              product.images[0] || "/images/commerce-hero.jpg"
                            }
                            alt={product.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                          />
                        </div>
                      </Link>

                      <div className="mt-4 flex items-center justify-between font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        <span>{product.categoryName}</span>
                        <span>
                          {outOfStock
                            ? "Sold out"
                            : product.stock <= 8
                            ? `Only ${product.stock} left`
                            : "In stock"}
                        </span>
                      </div>

                      <Link href={detailHref} className="mt-1.5 block">
                        <h3 className="font-display text-lg font-bold tracking-tight text-[#0F172A] transition-colors group-hover:text-[#6366F1] dark:text-white">
                          {product.title}
                        </h3>
                      </Link>

                      <p className="mt-1.5 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">
                        {product.description}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                      <div className="flex items-baseline gap-2 font-mono">
                        <span className="text-base font-bold text-[#0F172A] dark:text-white">
                          {formatCurrency(product.price)}
                        </span>
                        {product.compareAtPrice &&
                          product.compareAtPrice > product.price && (
                            <span className="text-xs text-slate-400 line-through">
                              {formatCurrency(product.compareAtPrice)}
                            </span>
                          )}
                      </div>

                      <button
                        type="button"
                        disabled={outOfStock}
                        onClick={() => addItem(product, 1)}
                        className="inline-flex items-center gap-1.5 rounded-md bg-[#0F172A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#6366F1] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-[#0F172A] dark:hover:bg-[#6366F1] dark:hover:text-white"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        <span>{outOfStock ? "Out of stock" : "Add to cart"}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <StoreFooter />
    </div>
  );
}
