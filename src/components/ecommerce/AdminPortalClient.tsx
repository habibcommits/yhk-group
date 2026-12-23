"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  Database,
  FolderTree,
  Image as ImageIcon,
  LayoutDashboard,
  Lock,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  ShoppingCart,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { StoreHeader } from "@/components/ecommerce/StoreHeader";
import {
  formatCurrency,
  type CategoryDto,
  type DashboardOverviewDto,
  type OrderDto,
  type OrderStatus,
  type PaymentStatus,
  type ProductDto,
  type ProductStatus,
} from "@/lib/ecommerce/types";

type AdminTab = "dashboard" | "categories" | "products" | "orders";

export function AdminPortalClient() {
  const [authLoading, setAuthLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [usingDefaults, setUsingDefaults] = useState(true);
  const [loginUser, setLoginUser] = useState("admin");
  const [loginPass, setLoginPass] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginBusy, setLoginBusy] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [overview, setOverview] = useState<DashboardOverviewDto | null>(null);
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [products, setProducts] = useState<ProductDto[]>([]);
  const [orders, setOrders] = useState<OrderDto[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Category Form State
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [catName, setCatName] = useState("");
  const [catSlug, setCatSlug] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [catImage, setCatImage] = useState("");
  const [catSort, setCatSort] = useState("1");
  const [catActive, setCatActive] = useState(true);
  const [savingCat, setSavingCat] = useState(false);
  const [uploadingCatImg, setUploadingCatImg] = useState(false);

  // Product Form State
  const [editingProdId, setEditingProdId] = useState<string | null>(null);
  const [prodTitle, setProdTitle] = useState("");
  const [prodSlug, setProdSlug] = useState("");
  const [prodSku, setProdSku] = useState("");
  const [prodDesc, setProdDesc] = useState("");
  const [prodPrice, setProdPrice] = useState("");
  const [prodCompareAt, setProdCompareAt] = useState("");
  const [prodStock, setProdStock] = useState("10");
  const [prodCatId, setProdCatId] = useState("");
  const [prodImages, setProdImages] = useState<string[]>([]);
  const [manualImgUrl, setManualImgUrl] = useState("");
  const [prodFeatured, setProdFeatured] = useState(false);
  const [prodStatus, setProdStatus] = useState<ProductStatus>("active");
  const [savingProd, setSavingProd] = useState(false);
  const [uploadingProdImg, setUploadingProdImg] = useState(false);
  const [prodSearch, setProdSearch] = useState("");

  // Orders Filter
  const [orderFilter, setOrderFilter] = useState<string>("all");

  const loadAllAdminData = useCallback(async () => {
    setLoadingData(true);
    setErrorMsg(null);
    try {
      const [ovRes, catRes, prodRes, ordRes] = await Promise.all([
        fetch("/api/ecommerce/admin/overview", { cache: "no-store" }),
        fetch("/api/ecommerce/admin/categories", { cache: "no-store" }),
        fetch("/api/ecommerce/admin/products", { cache: "no-store" }),
        fetch("/api/ecommerce/admin/orders", { cache: "no-store" }),
      ]);

      if (ovRes.status === 401) {
        setAuthenticated(false);
        return;
      }

      const [ovData, catData, prodData, ordData] = await Promise.all([
        ovRes.json(),
        catRes.json(),
        prodRes.json(),
        ordRes.json(),
      ]);

      if (ovData.ok) setOverview(ovData.overview);
      if (catData.ok) {
        setCategories(catData.categories);
        setProdCatId((prev) => prev || catData.categories[0]?.id || "");
      }
      if (prodData.ok) setProducts(prodData.products);
      if (ordData.ok) setOrders(ordData.orders);
    } catch {
      setErrorMsg("Failed to load e-commerce admin data.");
    } finally {
      setLoadingData(false);
    }
  }, []);

  const checkAuth = useCallback(async () => {
    setAuthLoading(true);
    try {
      const res = await fetch("/api/admin/auth", { cache: "no-store" });
      const data = await res.json();
      setAuthenticated(Boolean(data.authenticated));
      setUsingDefaults(Boolean(data.usingDefaultCredentials));
      if (data.authenticated) {
        await loadAllAdminData();
      }
    } catch {
      setAuthenticated(false);
    } finally {
      setAuthLoading(false);
    }
  }, [loadAllAdminData]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginBusy(true);
    setLoginError(null);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: loginUser, password: loginPass }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "Sign in failed.");
      } else {
        setAuthenticated(true);
        setUsingDefaults(Boolean(data.usingDefaultCredentials));
        setLoginPass("");
        await loadAllAdminData();
      }
    } catch {
      setLoginError("Network error while signing in.");
    } finally {
      setLoginBusy(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
    setOverview(null);
  }

  async function uploadFile(file: File, folder: string): Promise<string> {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", folder);

    const res = await fetch("/api/ecommerce/admin/upload", {
      method: "POST",
      body: fd,
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Upload failed");
    }
    return data.url as string;
  }

  // Category CRUD
  function resetCategoryForm() {
    setEditingCatId(null);
    setCatName("");
    setCatSlug("");
    setCatDesc("");
    setCatImage("");
    setCatSort(String(categories.length + 1));
    setCatActive(true);
  }

  function startEditCategory(cat: CategoryDto) {
    setEditingCatId(cat.id);
    setCatName(cat.name);
    setCatSlug(cat.slug);
    setCatDesc(cat.description);
    setCatImage(cat.imageUrl);
    setCatSort(String(cat.sortOrder));
    setCatActive(cat.isActive);
    setActiveTab("categories");
  }

  async function handleCategoryImageChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCatImg(true);
    setErrorMsg(null);
    try {
      const url = await uploadFile(file, "/yhk-ecommerce/categories");
      setCatImage(url);
      setBannerMsg("Category image uploaded.");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploadingCatImg(false);
      e.target.value = "";
    }
  }

  async function handleSaveCategory(e: React.FormEvent) {
    e.preventDefault();
    setSavingCat(true);
    setErrorMsg(null);
    setBannerMsg(null);
    try {
      const endpoint = editingCatId
        ? `/api/ecommerce/admin/categories/${encodeURIComponent(editingCatId)}`
        : "/api/ecommerce/admin/categories";
      const method = editingCatId ? "PATCH" : "POST";
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: catName,
          slug: catSlug || undefined,
          description: catDesc,
          imageUrl: catImage,
          sortOrder: Number(catSort) || 0,
          isActive: catActive,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to save category.");
      } else {
        setBannerMsg(
          editingCatId
            ? `Updated category "${data.category.name}".`
            : `Created category "${data.category.name}".`
        );
        resetCategoryForm();
        await loadAllAdminData();
      }
    } catch {
      setErrorMsg("Network error saving category.");
    } finally {
      setSavingCat(false);
    }
  }

  async function handleDeleteCategory(cat: CategoryDto) {
    setErrorMsg(null);
    setBannerMsg(null);
    const res = await fetch(
      `/api/ecommerce/admin/categories/${encodeURIComponent(cat.id)}`,
      { method: "DELETE" }
    );
    const data = await res.json();
    if (!res.ok) {
      setErrorMsg(data.error || "Unable to delete category.");
    } else {
      if (editingCatId === cat.id) resetCategoryForm();
      setBannerMsg(`Deleted category "${cat.name}".`);
      await loadAllAdminData();
    }
  }

  // Product CRUD
  function resetProductForm() {
    setEditingProdId(null);
    setProdTitle("");
    setProdSlug("");
    setProdSku("");
    setProdDesc("");
    setProdPrice("");
    setProdCompareAt("");
    setProdStock("10");
    setProdCatId(categories[0]?.id || "");
    setProdImages([]);
    setManualImgUrl("");
    setProdFeatured(false);
    setProdStatus("active");
  }

  function startEditProduct(p: ProductDto) {
    setEditingProdId(p.id);
    setProdTitle(p.title);
    setProdSlug(p.slug);
    setProdSku(p.sku);
    setProdDesc(p.description);
    setProdPrice(String(p.price));
    setProdCompareAt(p.compareAtPrice ? String(p.compareAtPrice) : "");
    setProdStock(String(p.stock));
    setProdCatId(p.categoryId);
    setProdImages(p.images);
    setProdFeatured(p.featured);
    setProdStatus(p.status);
    setActiveTab("products");
  }

  async function handleProductImagesUpload(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingProdImg(true);
    setErrorMsg(null);
    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files)) {
        const url = await uploadFile(file, "/yhk-ecommerce/products");
        uploadedUrls.push(url);
      }
      setProdImages((prev) => [...prev, ...uploadedUrls]);
      setBannerMsg(
        `Uploaded ${uploadedUrls.length} image${
          uploadedUrls.length > 1 ? "s" : ""
        }.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploadingProdImg(false);
      e.target.value = "";
    }
  }

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    setSavingProd(true);
    setErrorMsg(null);
    setBannerMsg(null);

    try {
      const endpoint = editingProdId
        ? `/api/ecommerce/admin/products/${encodeURIComponent(editingProdId)}`
        : "/api/ecommerce/admin/products";
      const method = editingProdId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: prodTitle,
          slug: prodSlug || undefined,
          sku: prodSku || undefined,
          description: prodDesc,
          price: Number(prodPrice),
          compareAtPrice: prodCompareAt ? Number(prodCompareAt) : null,
          stock: Number(prodStock) || 0,
          categoryId: prodCatId,
          images: prodImages,
          featured: prodFeatured,
          status: prodStatus,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to save product.");
      } else {
        setBannerMsg(
          editingProdId
            ? `Updated product "${data.product.title}".`
            : `Created product "${data.product.title}".`
        );
        resetProductForm();
        await loadAllAdminData();
      }
    } catch {
      setErrorMsg("Network error saving product.");
    } finally {
      setSavingProd(false);
    }
  }

  async function handleDeleteProduct(p: ProductDto) {
    setErrorMsg(null);
    setBannerMsg(null);
    const res = await fetch(
      `/api/ecommerce/admin/products/${encodeURIComponent(p.id)}`,
      { method: "DELETE" }
    );
    const data = await res.json();
    if (!res.ok) {
      setErrorMsg(data.error || "Failed to delete product.");
    } else {
      if (editingProdId === p.id) resetProductForm();
      setBannerMsg(`Deleted product "${p.title}".`);
      await loadAllAdminData();
    }
  }

  // Orders Update
  async function handleOrderUpdate(
    orderId: string,
    patch: { orderStatus?: OrderStatus; paymentStatus?: PaymentStatus }
  ) {
    setErrorMsg(null);
    const res = await fetch(
      `/api/ecommerce/admin/orders/${encodeURIComponent(orderId)}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      }
    );
    const data = await res.json();
    if (!res.ok) {
      setErrorMsg(data.error || "Failed to update order status.");
    } else {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? data.order : o))
      );
      setBannerMsg(`Updated order ${data.order.orderNumber}.`);
      const ovRes = await fetch("/api/ecommerce/admin/overview", {
        cache: "no-store",
      });
      const ovData = await ovRes.json();
      if (ovData.ok) setOverview(ovData.overview);
    }
  }

  const filteredProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q)
    );
  }, [products, prodSearch]);

  const filteredOrders = useMemo(() => {
    if (orderFilter === "all") return orders;
    return orders.filter((o) => o.orderStatus === orderFilter);
  }, [orders, orderFilter]);

  return (
    <div className="min-h-screen bg-slate-50 text-[#0F172A] transition-colors duration-200 dark:bg-[#0B1120] dark:text-white">
      <StoreHeader isAdminView />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {authLoading ? (
          <div className="mx-auto max-w-md rounded-md border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-[#0F172A]">
            Checking store administrator session...
          </div>
        ) : !authenticated ? (
          <div className="mx-auto max-w-md rounded-md border border-slate-200 bg-white p-7 dark:border-slate-800 dark:bg-[#0F172A] sm:p-8">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#6366F1]">
              <Lock className="h-3.5 w-3.5" />
              <span>Store Admin</span>
            </div>
            <h1 className="mt-2 font-display text-2xl font-bold">
              YHK E-Commerce Dashboard
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Sign in to manage categories, products (with ImageKit uploads),
              and customer orders.
            </p>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Username
                </label>
                <input
                  type="text"
                  required
                  value={loginUser}
                  onChange={(e) => setLoginUser(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#0B1120]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  placeholder="Enter admin password"
                  className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#0B1120]"
                />
              </div>

              {loginError && (
                <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-300">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                disabled={loginBusy}
                className="w-full rounded-md bg-[#0F172A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#6366F1] disabled:opacity-60 dark:bg-white dark:text-[#0F172A] dark:hover:bg-[#6366F1] dark:hover:text-white"
              >
                {loginBusy ? "Signing in..." : "Sign in"}
              </button>
            </form>

            {usingDefaults && (
              <p className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                Default credentials:{" "}
                <span className="font-mono font-semibold">admin / admin</span>.
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Top Bar */}
            <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800 md:flex-row md:items-center">
              <div>
                <h1 className="font-display text-2xl font-bold sm:text-3xl">
                  Store Administration
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono ${
                      overview?.storageMode === "mongodb"
                        ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                        : "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200"
                    }`}
                  >
                    <Database className="h-3 w-3" />
                    {overview?.storageMode === "mongodb"
                      ? "MongoDB Connected"
                      : "Memory Fallback (Set MONGODB_URI)"}
                  </span>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono ${
                      overview?.imagekitConfigured
                        ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                        : "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200"
                    }`}
                  >
                    <ImageIcon className="h-3 w-3" />
                    {overview?.imagekitConfigured
                      ? "ImageKit CDN Connected"
                      : "Local Upload Fallback (Set IMAGEKIT_* keys)"}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={loadAllAdminData}
                  disabled={loadingData}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${
                      loadingData ? "animate-spin" : ""
                    }`}
                  />
                  <span>Refresh</span>
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign out</span>
                </button>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4 dark:border-slate-800">
              {[
                {
                  key: "dashboard" as AdminTab,
                  label: "Dashboard",
                  icon: LayoutDashboard,
                },
                {
                  key: "categories" as AdminTab,
                  label: `Categories (${categories.length})`,
                  icon: FolderTree,
                },
                {
                  key: "products" as AdminTab,
                  label: `Products (${products.length})`,
                  icon: Box,
                },
                {
                  key: "orders" as AdminTab,
                  label: `Orders (${orders.length})`,
                  icon: ShoppingCart,
                },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-[#0F172A] text-white dark:bg-[#6366F1]"
                        : "bg-white text-slate-600 hover:bg-slate-100 dark:bg-[#0F172A] dark:text-slate-300 dark:hover:bg-slate-800"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {bannerMsg && (
              <div className="flex items-center justify-between gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  {bannerMsg}
                </span>
                <button
                  type="button"
                  onClick={() => setBannerMsg(null)}
                  className="opacity-70 hover:opacity-100"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {errorMsg && (
              <div className="flex items-center justify-between gap-2 rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-300">
                <span>{errorMsg}</span>
                <button
                  type="button"
                  onClick={() => setErrorMsg(null)}
                  className="opacity-70 hover:opacity-100"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* TAB 1: DASHBOARD */}
            {activeTab === "dashboard" && overview && (
              <div className="space-y-8">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-md border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F172A]">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                      Total Revenue
                    </p>
                    <p className="mt-2 font-display text-2xl font-bold">
                      {formatCurrency(overview.stats.totalRevenue)}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Excludes cancelled orders
                    </p>
                  </div>

                  <div className="rounded-md border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F172A]">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                      Orders
                    </p>
                    <p className="mt-2 font-display text-2xl font-bold">
                      {overview.stats.totalOrders}
                    </p>
                    <p className="mt-1 text-xs text-[#6366F1]">
                      {overview.stats.pendingOrders} awaiting fulfillment
                    </p>
                  </div>

                  <div className="rounded-md border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F172A]">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                      Products
                    </p>
                    <p className="mt-2 font-display text-2xl font-bold">
                      {overview.stats.activeProducts}
                      <span className="ml-1 text-sm font-normal text-slate-400">
                        / {overview.stats.totalProducts}
                      </span>
                    </p>
                    <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
                      {overview.stats.lowStockCount} low-stock items
                    </p>
                  </div>

                  <div className="rounded-md border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F172A]">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                      Categories
                    </p>
                    <p className="mt-2 font-display text-2xl font-bold">
                      {overview.stats.totalCategories}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Store collections
                    </p>
                  </div>
                </div>

                <div className="grid gap-8 lg:grid-cols-12">
                  {/* Recent Orders */}
                  <div className="rounded-md border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0F172A] lg:col-span-7">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                      <h2 className="font-display text-base font-bold">
                        Recent Orders
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab("orders")}
                        className="font-mono text-xs text-[#6366F1] hover:underline"
                      >
                        Manage all
                      </button>
                    </div>
                    <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
                      {overview.recentOrders.map((ord) => (
                        <div
                          key={ord.id}
                          className="flex items-center justify-between gap-4 py-3 text-sm"
                        >
                          <div>
                            <p className="font-mono text-xs font-semibold">
                              {ord.orderNumber} · {ord.customerName}
                            </p>
                            <p className="text-xs text-slate-500">
                              {ord.items.length} item(s) · {ord.paymentMethod}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-mono text-xs font-bold">
                              {formatCurrency(ord.total)}
                            </p>
                            <p className="font-mono text-[11px] uppercase text-[#6366F1]">
                              {ord.orderStatus}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Low Stock */}
                  <div className="rounded-md border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0F172A] lg:col-span-5">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                      <h2 className="flex items-center gap-2 font-display text-base font-bold">
                        <AlertTriangle className="h-4 w-4 text-amber-500" />
                        <span>Low Stock Alerts</span>
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab("products")}
                        className="font-mono text-xs text-[#6366F1] hover:underline"
                      >
                        Inventory
                      </button>
                    </div>
                    {overview.lowStockProducts.length === 0 ? (
                      <p className="py-6 text-xs text-slate-500">
                        All active products have healthy inventory levels.
                      </p>
                    ) : (
                      <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
                        {overview.lowStockProducts.map((p) => (
                          <div
                            key={p.id}
                            className="flex items-center justify-between py-3 text-xs"
                          >
                            <span className="font-medium">{p.title}</span>
                            <span className="font-mono font-semibold text-amber-600 dark:text-amber-400">
                              {p.stock} left
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: CATEGORIES */}
            {activeTab === "categories" && (
              <div className="grid gap-8 lg:grid-cols-12">
                <form
                  onSubmit={handleSaveCategory}
                  className="h-fit space-y-4 rounded-md border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0F172A] lg:col-span-5"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                    <h2 className="font-display text-base font-bold">
                      {editingCatId ? "Edit Category" : "New Category"}
                    </h2>
                    {editingCatId && (
                      <button
                        type="button"
                        onClick={resetCategoryForm}
                        className="text-xs text-slate-500 hover:text-[#0F172A] dark:hover:text-white"
                      >
                        Cancel
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium">Name</label>
                    <input
                      type="text"
                      required
                      value={catName}
                      onChange={(e) => setCatName(e.target.value)}
                      placeholder="Apparel & Essentials"
                      className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#0B1120]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium">
                        Slug (Optional)
                      </label>
                      <input
                        type="text"
                        value={catSlug}
                        onChange={(e) => setCatSlug(e.target.value)}
                        placeholder="apparel-essentials"
                        className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-[#0B1120]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium">
                        Sort Order
                      </label>
                      <input
                        type="number"
                        value={catSort}
                        onChange={(e) => setCatSort(e.target.value)}
                        className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-[#0B1120]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium">
                      Description
                    </label>
                    <textarea
                      rows={2}
                      value={catDesc}
                      onChange={(e) => setCatDesc(e.target.value)}
                      className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#0B1120]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium">
                      Category Image (ImageKit or URL)
                    </label>
                    <div className="mt-1.5 flex items-center gap-2">
                      <input
                        type="text"
                        value={catImage}
                        onChange={(e) => setCatImage(e.target.value)}
                        placeholder="https://ik.imagekit.io/..."
                        className="flex-1 rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-[#0B1120]"
                      />
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 px-3 py-2 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
                        <Upload className="h-3.5 w-3.5" />
                        <span>{uploadingCatImg ? "..." : "Upload"}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleCategoryImageChange}
                          className="sr-only"
                        />
                      </label>
                    </div>
                  </div>

                  <label className="flex items-center gap-2 text-xs font-medium">
                    <input
                      type="checkbox"
                      checked={catActive}
                      onChange={(e) => setCatActive(e.target.checked)}
                    />
                    <span>Active on storefront</span>
                  </label>

                  <button
                    type="submit"
                    disabled={savingCat}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#0F172A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#6366F1] disabled:opacity-60 dark:bg-white dark:text-[#0F172A]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>
                      {savingCat
                        ? "Saving..."
                        : editingCatId
                        ? "Update Category"
                        : "Create Category"}
                    </span>
                  </button>
                </form>

                <div className="divide-y divide-slate-200 overflow-hidden rounded-md border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-[#0F172A] lg:col-span-7">
                  {categories.map((cat) => (
                    <div
                      key={cat.id}
                      className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-center gap-3.5">
                        <img
                          src={cat.imageUrl || "/images/commerce-hero.jpg"}
                          alt={cat.name}
                          className="h-12 w-12 shrink-0 rounded-sm border border-slate-200 object-cover dark:border-slate-700"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-display text-sm font-bold">
                              {cat.name}
                            </p>
                            {!cat.isActive && (
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-500 dark:bg-slate-800">
                                Hidden
                              </span>
                            )}
                          </div>
                          <p className="font-mono text-xs text-slate-500">
                            /{cat.slug} · {cat.productCount ?? 0} products
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEditCategory(cat)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium hover:border-[#6366F1] dark:border-slate-700"
                        >
                          <Pencil className="h-3 w-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-slate-700 dark:text-red-400"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: PRODUCTS */}
            {activeTab === "products" && (
              <div className="grid gap-8 lg:grid-cols-12">
                <form
                  onSubmit={handleSaveProduct}
                  className="h-fit space-y-4 rounded-md border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0F172A] lg:col-span-5"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                    <h2 className="font-display text-base font-bold">
                      {editingProdId ? "Edit Product" : "New Product"}
                    </h2>
                    {editingProdId && (
                      <button
                        type="button"
                        onClick={resetProductForm}
                        className="text-xs text-slate-500 hover:text-[#0F172A] dark:hover:text-white"
                      >
                        Cancel
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium">Title</label>
                    <input
                      type="text"
                      required
                      value={prodTitle}
                      onChange={(e) => setProdTitle(e.target.value)}
                      placeholder="Midnight Merino Overshirt"
                      className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#0B1120]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium">
                        Category
                      </label>
                      <select
                        required
                        value={prodCatId}
                        onChange={(e) => setProdCatId(e.target.value)}
                        className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#0B1120]"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium">SKU</label>
                      <input
                        type="text"
                        value={prodSku}
                        onChange={(e) => setProdSku(e.target.value)}
                        placeholder="Auto-generated"
                        className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-[#0B1120]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-medium">
                        Price ($)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min={0}
                        required
                        value={prodPrice}
                        onChange={(e) => setProdPrice(e.target.value)}
                        className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-[#0B1120]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium">
                        Compare ($)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min={0}
                        value={prodCompareAt}
                        onChange={(e) => setProdCompareAt(e.target.value)}
                        className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-[#0B1120]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium">Stock</label>
                      <input
                        type="number"
                        min={0}
                        required
                        value={prodStock}
                        onChange={(e) => setProdStock(e.target.value)}
                        className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-[#0B1120]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium">
                        Status
                      </label>
                      <select
                        value={prodStatus}
                        onChange={(e) =>
                          setProdStatus(e.target.value as ProductStatus)
                        }
                        className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#0B1120]"
                      >
                        <option value="active">Active</option>
                        <option value="draft">Draft</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>
                    <div className="flex items-end pb-2">
                      <label className="flex items-center gap-2 text-xs font-medium">
                        <input
                          type="checkbox"
                          checked={prodFeatured}
                          onChange={(e) => setProdFeatured(e.target.checked)}
                        />
                        <span>Featured product</span>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium">
                      Description
                    </label>
                    <textarea
                      rows={3}
                      value={prodDesc}
                      onChange={(e) => setProdDesc(e.target.value)}
                      className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#0B1120]"
                    />
                  </div>

                  {/* ImageKit Multi-Image Upload */}
                  <div className="space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-medium">
                        Product Images (ImageKit)
                      </label>
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#6366F1] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#4F46E5]">
                        <Upload className="h-3.5 w-3.5" />
                        <span>
                          {uploadingProdImg ? "Uploading..." : "Upload files"}
                        </span>
                        <input
                          type="file"
                          multiple
                          accept="image/*"
                          onChange={handleProductImagesUpload}
                          className="sr-only"
                        />
                      </label>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={manualImgUrl}
                        onChange={(e) => setManualImgUrl(e.target.value)}
                        placeholder="Or paste ImageKit URL..."
                        className="flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs dark:border-slate-700 dark:bg-[#0B1120]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!manualImgUrl.trim()) return;
                          setProdImages((prev) => [
                            ...prev,
                            manualImgUrl.trim(),
                          ]);
                          setManualImgUrl("");
                        }}
                        className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium dark:border-slate-700"
                      >
                        Add
                      </button>
                    </div>

                    {prodImages.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {prodImages.map((img, idx) => (
                          <div key={`${img}-${idx}`} className="relative">
                            <img
                              src={img}
                              alt=""
                              className="h-14 w-14 rounded-sm border border-slate-200 object-cover dark:border-slate-700"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setProdImages((prev) =>
                                  prev.filter((_, i) => i !== idx)
                                )
                              }
                              aria-label="Remove image"
                              className="absolute -right-1.5 -top-1.5 rounded-full bg-slate-900 p-0.5 text-white"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={savingProd}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#0F172A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#6366F1] disabled:opacity-60 dark:bg-white dark:text-[#0F172A]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>
                      {savingProd
                        ? "Saving..."
                        : editingProdId
                        ? "Update Product"
                        : "Create Product"}
                    </span>
                  </button>
                </form>

                <div className="space-y-4 lg:col-span-7">
                  <div className="rounded-md border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#0F172A]">
                    <input
                      type="text"
                      value={prodSearch}
                      onChange={(e) => setProdSearch(e.target.value)}
                      placeholder="Filter products by title, SKU, or category..."
                      className="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#0B1120]"
                    />
                  </div>

                  <div className="divide-y divide-slate-200 overflow-hidden rounded-md border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-[#0F172A]">
                    {filteredProducts.map((p) => (
                      <div
                        key={p.id}
                        className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
                      >
                        <div className="flex items-center gap-3.5">
                          <img
                            src={p.images[0] || "/images/commerce-hero.jpg"}
                            alt={p.title}
                            className="h-14 w-14 shrink-0 rounded-sm border border-slate-200 object-cover dark:border-slate-700"
                          />
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-display text-sm font-bold">
                                {p.title}
                              </p>
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] uppercase dark:bg-slate-800">
                                {p.status}
                              </span>
                            </div>
                            <p className="mt-0.5 font-mono text-xs text-slate-500">
                              {p.sku} · {p.categoryName} ·{" "}
                              {formatCurrency(p.price)} · Stock {p.stock}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => startEditProduct(p)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium hover:border-[#6366F1] dark:border-slate-700"
                          >
                            <Pencil className="h-3 w-3" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-slate-700 dark:text-red-400"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: ORDERS */}
            {activeTab === "orders" && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    "all",
                    "pending",
                    "processing",
                    "shipped",
                    "delivered",
                    "cancelled",
                  ].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setOrderFilter(st)}
                      className={`rounded-md px-3 py-1.5 font-mono text-xs capitalize ${
                        orderFilter === st
                          ? "bg-[#0F172A] font-semibold text-white dark:bg-[#6366F1]"
                          : "bg-white text-slate-600 hover:bg-slate-100 dark:bg-[#0F172A] dark:text-slate-300"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                <div className="space-y-4">
                  {filteredOrders.length === 0 ? (
                    <div className="rounded-md border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-[#0F172A]">
                      No orders in this status.
                    </div>
                  ) : (
                    filteredOrders.map((ord) => (
                      <div
                        key={ord.id}
                        className="rounded-md border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0F172A]"
                      >
                        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800 md:flex-row md:items-center">
                          <div>
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="font-mono text-sm font-bold text-[#6366F1]">
                                {ord.orderNumber}
                              </span>
                              <span className="font-display text-base font-semibold">
                                {ord.customerName}
                              </span>
                              <span className="font-mono text-xs text-slate-400">
                                {new Date(ord.createdAt).toLocaleString()}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                              {ord.customerEmail} · {ord.customerPhone} ·{" "}
                              {ord.shippingAddress.line1},{" "}
                              {ord.shippingAddress.city},{" "}
                              {ord.shippingAddress.country}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-3">
                            <div>
                              <label className="block font-mono text-[10px] uppercase text-slate-400">
                                Order Status
                              </label>
                              <select
                                value={ord.orderStatus}
                                onChange={(e) =>
                                  handleOrderUpdate(ord.id, {
                                    orderStatus: e.target.value as OrderStatus,
                                  })
                                }
                                className="mt-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs dark:border-slate-700 dark:bg-[#0B1120]"
                              >
                                <option value="pending">pending</option>
                                <option value="processing">processing</option>
                                <option value="shipped">shipped</option>
                                <option value="delivered">delivered</option>
                                <option value="cancelled">cancelled</option>
                              </select>
                            </div>

                            <div>
                              <label className="block font-mono text-[10px] uppercase text-slate-400">
                                Payment ({ord.paymentMethod})
                              </label>
                              <select
                                value={ord.paymentStatus}
                                onChange={(e) =>
                                  handleOrderUpdate(ord.id, {
                                    paymentStatus: e.target
                                      .value as PaymentStatus,
                                  })
                                }
                                className="mt-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs dark:border-slate-700 dark:bg-[#0B1120]"
                              >
                                <option value="pending">pending</option>
                                <option value="paid">paid</option>
                                <option value="refunded">refunded</option>
                              </select>
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 divide-y divide-slate-100 text-xs dark:divide-slate-800">
                          {ord.items.map((item, idx) => (
                            <div
                              key={`${item.productId}-${idx}`}
                              className="flex items-center justify-between py-2"
                            >
                              <span>
                                {item.title} × {item.quantity}
                              </span>
                              <span className="font-mono">
                                {formatCurrency(item.price * item.quantity)}
                              </span>
                            </div>
                          ))}
                          <div className="flex items-center justify-between pt-3 text-sm font-bold">
                            <span>Order Total</span>
                            <span className="font-mono">
                              {formatCurrency(ord.total)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
