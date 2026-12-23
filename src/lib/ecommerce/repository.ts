import { connectToDatabase, isMongoConfigured } from "@/lib/ecommerce/mongodb";
import {
  CategoryModel,
  OrderModel,
  ProductModel,
  type ICategory,
  type IOrder,
  type IProduct,
} from "@/lib/ecommerce/models";
import { getImageKitConfig } from "@/lib/ecommerce/imagekit";
import {
  slugifyText,
  type CategoryDto,
  type DashboardOverviewDto,
  type OrderDto,
  type OrderStatus,
  type PaymentMethod,
  type PaymentStatus,
  type ProductDto,
  type ProductStatus,
} from "@/lib/ecommerce/types";

interface SeedState {
  categories: CategoryDto[];
  products: ProductDto[];
  orders: OrderDto[];
  seededMongo: boolean;
  mongoSeedPromise?: Promise<void>;
}

const nowIso = () => new Date().toISOString();

const INITIAL_CATEGORIES: CategoryDto[] = [
  {
    id: "cat-apparel",
    name: "Apparel & Essentials",
    slug: "apparel-essentials",
    description: "Minimalist everyday garments and tailored essentials.",
    imageUrl: "/images/commerce-hero.jpg",
    isActive: true,
    sortOrder: 1,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  },
  {
    id: "cat-workspace",
    name: "Workspace & Tech",
    slug: "workspace-tech",
    description: "Desk tools, studio hardware, and creator accessories.",
    imageUrl: "/images/digital-hero.jpg",
    isActive: true,
    sortOrder: 2,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  },
  {
    id: "cat-print",
    name: "Paper & Stationery",
    slug: "paper-stationery",
    description: "Heavyweight notebooks, planners, and studio print sets.",
    imageUrl: "/images/digital-worksheets.jpg",
    isActive: true,
    sortOrder: 3,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  },
  {
    id: "cat-creator",
    name: "Creator Gear",
    slug: "creator-gear",
    description: "Mobile optics, lighting rigs, and field production kits.",
    imageUrl: "/images/studio-hero.jpg",
    isActive: true,
    sortOrder: 4,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  },
];

const INITIAL_PRODUCTS: ProductDto[] = [
  {
    id: "prod-merino-knit",
    title: "Midnight Merino Overshirt",
    slug: "midnight-merino-overshirt",
    sku: "YHK-APP-001",
    description:
      "Structured heavyweight merino wool overshirt finished with matte corozo buttons and relaxed tailoring for year-round layering.",
    price: 148,
    compareAtPrice: 185,
    stock: 24,
    categoryId: "cat-apparel",
    categorySlug: "apparel-essentials",
    categoryName: "Apparel & Essentials",
    images: ["/images/commerce-hero.jpg"],
    featured: true,
    status: "active",
    createdAt: nowIso(),
    updatedAt: nowIso(),
  },
  {
    id: "prod-desk-mat",
    title: "Architectural Desk Kit",
    slug: "architectural-desk-kit",
    sku: "YHK-WRK-002",
    description:
      "Curated creator workstation bundle featuring anodized aluminum stand, precision stylus tray, and cable organizer.",
    price: 94,
    compareAtPrice: 120,
    stock: 18,
    categoryId: "cat-workspace",
    categorySlug: "workspace-tech",
    categoryName: "Workspace & Tech",
    images: ["/images/digital-hero.jpg"],
    featured: true,
    status: "active",
    createdAt: nowIso(),
    updatedAt: nowIso(),
  },
  {
    id: "prod-grid-notebook",
    title: "B2–C Dot-Grid Studio Notebook",
    slug: "b2c-dot-grid-studio-notebook",
    sku: "YHK-PAP-003",
    description:
      "120gsm archival acid-free paper bound flat for sketching brand marks, storyboards, and daily sprint planning.",
    price: 28,
    stock: 65,
    categoryId: "cat-print",
    categorySlug: "paper-stationery",
    categoryName: "Paper & Stationery",
    images: ["/images/digital-worksheets.jpg"],
    featured: false,
    status: "active",
    createdAt: nowIso(),
    updatedAt: nowIso(),
  },
  {
    id: "prod-cinema-lens",
    title: "Pro Mobile Optics Rig",
    slug: "pro-mobile-optics-rig",
    sku: "YHK-CRT-004",
    description:
      "Multi-element anamorphic and macro mobile lens kit engineered for commercial UGC creators and handheld shoots.",
    price: 175,
    compareAtPrice: 210,
    stock: 7,
    categoryId: "cat-creator",
    categorySlug: "creator-gear",
    categoryName: "Creator Gear",
    images: ["/images/studio-hero.jpg"],
    featured: true,
    status: "active",
    createdAt: nowIso(),
    updatedAt: nowIso(),
  },
  {
    id: "prod-graphite-sketch",
    title: "Identity Draftsman Set",
    slug: "identity-draftsman-set",
    sku: "YHK-PAP-005",
    description:
      "Cedar drafting pencils, kraft grid pads, and weighted brass sharpener curated for brand designers.",
    price: 42,
    stock: 40,
    categoryId: "cat-print",
    categorySlug: "paper-stationery",
    categoryName: "Paper & Stationery",
    images: ["/images/studio-branding.jpg"],
    featured: false,
    status: "active",
    createdAt: nowIso(),
    updatedAt: nowIso(),
  },
  {
    id: "prod-boutique-tote",
    title: "Gallery Heavy Canvas Tote",
    slug: "gallery-heavy-canvas-tote",
    sku: "YHK-APP-006",
    description:
      "18oz organic brushed cotton carryall with internal 16-inch laptop sleeve and reinforced bridle stitching.",
    price: 68,
    stock: 4,
    categoryId: "cat-apparel",
    categorySlug: "apparel-essentials",
    categoryName: "Apparel & Essentials",
    images: ["/images/commerce-retail.jpg"],
    featured: false,
    status: "active",
    createdAt: nowIso(),
    updatedAt: nowIso(),
  },
];

const INITIAL_ORDERS: OrderDto[] = [
  {
    id: "ord-sample-1001",
    orderNumber: "YHK-1001",
    customerName: "Sara Jenkins",
    customerEmail: "sara.jenkins@example.com",
    customerPhone: "+1 555 234 8910",
    shippingAddress: {
      line1: "410 Mercer Street, Apt 4B",
      city: "New York",
      postalCode: "10013",
      country: "United States",
    },
    paymentMethod: "cod",
    paymentStatus: "pending",
    orderStatus: "processing",
    items: [
      {
        productId: "prod-merino-knit",
        title: "Midnight Merino Overshirt",
        slug: "midnight-merino-overshirt",
        image: "/images/commerce-hero.jpg",
        price: 148,
        quantity: 1,
      },
      {
        productId: "prod-grid-notebook",
        title: "B2–C Dot-Grid Studio Notebook",
        slug: "b2c-dot-grid-studio-notebook",
        image: "/images/digital-worksheets.jpg",
        price: 28,
        quantity: 2,
      },
    ],
    subtotal: 204,
    shippingFee: 0,
    total: 204,
    notes: "Leave parcel at front concierge.",
    createdAt: nowIso(),
    updatedAt: nowIso(),
  },
  {
    id: "ord-sample-1002",
    orderNumber: "YHK-1002",
    customerName: "Omar Farooq",
    customerEmail: "omar@studio-client.example",
    customerPhone: "+971 50 482 1190",
    shippingAddress: {
      line1: "Alserkal Avenue, Unit 19",
      city: "Dubai",
      postalCode: "00000",
      country: "UAE",
    },
    paymentMethod: "bank_transfer",
    paymentStatus: "paid",
    orderStatus: "shipped",
    items: [
      {
        productId: "prod-cinema-lens",
        title: "Pro Mobile Optics Rig",
        slug: "pro-mobile-optics-rig",
        image: "/images/studio-hero.jpg",
        price: 175,
        quantity: 1,
      },
    ],
    subtotal: 175,
    shippingFee: 12,
    total: 187,
    notes: "Invoice sent via email.",
    createdAt: nowIso(),
    updatedAt: nowIso(),
  },
];

declare global {
  var _yhkEcommerceSeed: SeedState | undefined;
}

function getMemoryStore(): SeedState {
  if (!globalThis._yhkEcommerceSeed) {
    globalThis._yhkEcommerceSeed = {
      categories: structuredClone(INITIAL_CATEGORIES),
      products: structuredClone(INITIAL_PRODUCTS),
      orders: structuredClone(INITIAL_ORDERS),
      seededMongo: false,
    };
  }
  return globalThis._yhkEcommerceSeed;
}

function mapCategory(doc: ICategory): CategoryDto {
  return {
    id: String(doc._id),
    name: doc.name,
    slug: doc.slug,
    description: doc.description || "",
    imageUrl: doc.imageUrl || "",
    isActive: doc.isActive,
    sortOrder: doc.sortOrder ?? 0,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

function mapProduct(doc: IProduct): ProductDto {
  return {
    id: String(doc._id),
    title: doc.title,
    slug: doc.slug,
    sku: doc.sku,
    description: doc.description || "",
    price: doc.price,
    compareAtPrice: doc.compareAtPrice,
    stock: doc.stock,
    categoryId: doc.categoryId,
    categorySlug: doc.categorySlug,
    categoryName: doc.categoryName,
    images: doc.images ?? [],
    featured: doc.featured,
    status: doc.status,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

function mapOrder(doc: IOrder): OrderDto {
  return {
    id: String(doc._id),
    orderNumber: doc.orderNumber,
    customerName: doc.customerName,
    customerEmail: doc.customerEmail,
    customerPhone: doc.customerPhone,
    shippingAddress: doc.shippingAddress,
    paymentMethod: doc.paymentMethod,
    paymentStatus: doc.paymentStatus,
    orderStatus: doc.orderStatus,
    items: doc.items.map((item) => ({
      productId: item.productId,
      title: item.title,
      slug: item.slug,
      image: item.image || "",
      price: item.price,
      quantity: item.quantity,
    })),
    subtotal: doc.subtotal,
    shippingFee: doc.shippingFee,
    total: doc.total,
    notes: doc.notes,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

async function ensureMongoSeededIfEmpty() {
  const mem = getMemoryStore();
  if (mem.seededMongo) return;
  if (mem.mongoSeedPromise) {
    await mem.mongoSeedPromise;
    return;
  }

  mem.mongoSeedPromise = (async () => {
    await connectToDatabase();
    const [catCount, prodCount, orderCount] = await Promise.all([
      CategoryModel.countDocuments(),
      ProductModel.countDocuments(),
      OrderModel.countDocuments(),
    ]);

    if (catCount === 0 || (prodCount === 0 && orderCount === 0)) {
      if (catCount === 0) {
        for (const c of INITIAL_CATEGORIES) {
          await CategoryModel.findOneAndUpdate(
            { slug: c.slug },
            {
              $setOnInsert: {
                name: c.name,
                slug: c.slug,
                description: c.description,
                imageUrl: c.imageUrl,
                isActive: c.isActive,
                sortOrder: c.sortOrder,
              },
            },
            { upsert: true, new: true }
          );
        }
      }

      if (prodCount === 0 && orderCount === 0) {
        const existingCats = await CategoryModel.find();
        const catBySlug = new Map<string, ICategory>(
          existingCats.map((c) => [c.slug, c])
        );

        for (const p of INITIAL_PRODUCTS) {
          const cat = catBySlug.get(p.categorySlug);
          await ProductModel.findOneAndUpdate(
            { slug: p.slug },
            {
              $setOnInsert: {
                title: p.title,
                slug: p.slug,
                sku: p.sku,
                description: p.description,
                price: p.price,
                compareAtPrice: p.compareAtPrice,
                stock: p.stock,
                categoryId: cat ? String(cat._id) : p.categoryId,
                categorySlug: cat ? cat.slug : p.categorySlug,
                categoryName: cat ? cat.name : p.categoryName,
                images: p.images,
                featured: p.featured,
                status: p.status,
              },
            },
            { upsert: true, new: true }
          );
        }
      }
    }

    mem.seededMongo = true;
  })();

  try {
    await mem.mongoSeedPromise;
  } finally {
    mem.mongoSeedPromise = undefined;
  }
}

// ---------- CATEGORIES ----------

export async function listCategories(onlyActive = false): Promise<CategoryDto[]> {
  if (!isMongoConfigured()) {
    const mem = getMemoryStore();
    return mem.categories
      .filter((c) => (onlyActive ? c.isActive : true))
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((c) => ({
        ...c,
        productCount: mem.products.filter((p) => p.categoryId === c.id).length,
      }));
  }

  await ensureMongoSeededIfEmpty();
  const filter = onlyActive ? { isActive: true } : {};
  const docs = await CategoryModel.find(filter).sort({ sortOrder: 1, name: 1 });
  const products = await ProductModel.find({}, { categoryId: 1 });
  const countMap = new Map<string, number>();
  for (const p of products) {
    countMap.set(p.categoryId, (countMap.get(p.categoryId) ?? 0) + 1);
  }
  return docs.map((d) => ({
    ...mapCategory(d),
    productCount: countMap.get(String(d._id)) ?? 0,
  }));
}

export async function createCategory(input: {
  name: string;
  slug?: string;
  description?: string;
  imageUrl?: string;
  isActive?: boolean;
  sortOrder?: number;
}): Promise<CategoryDto> {
  const name = input.name.trim();
  if (!name) throw new Error("Category name is required.");
  const slug = slugifyText(input.slug?.trim() || name);
  if (!slug) throw new Error("Valid category slug is required.");

  if (!isMongoConfigured()) {
    const mem = getMemoryStore();
    if (mem.categories.some((c) => c.slug === slug)) {
      throw new Error(`Category slug "${slug}" already exists.`);
    }
    const created: CategoryDto = {
      id: `cat-${Date.now().toString(36)}`,
      name,
      slug,
      description: input.description?.trim() || "",
      imageUrl: input.imageUrl?.trim() || "/images/commerce-hero.jpg",
      isActive: input.isActive ?? true,
      sortOrder: Number(input.sortOrder) || mem.categories.length + 1,
      productCount: 0,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    mem.categories.push(created);
    return created;
  }

  await ensureMongoSeededIfEmpty();
  const doc = await CategoryModel.create({
    name,
    slug,
    description: input.description?.trim() || "",
    imageUrl: input.imageUrl?.trim() || "/images/commerce-hero.jpg",
    isActive: input.isActive ?? true,
    sortOrder: Number(input.sortOrder) || 0,
  });
  return mapCategory(doc);
}

export async function updateCategory(
  id: string,
  input: Partial<{
    name: string;
    slug: string;
    description: string;
    imageUrl: string;
    isActive: boolean;
    sortOrder: number;
  }>
): Promise<CategoryDto> {
  if (!isMongoConfigured()) {
    const mem = getMemoryStore();
    const idx = mem.categories.findIndex((c) => c.id === id);
    if (idx === -1) throw new Error("Category not found.");
    const current = mem.categories[idx];
    const nextName = input.name?.trim() || current.name;
    const nextSlug = input.slug ? slugifyText(input.slug) : current.slug;
    const updated: CategoryDto = {
      ...current,
      name: nextName,
      slug: nextSlug,
      description:
        input.description !== undefined
          ? input.description.trim()
          : current.description,
      imageUrl:
        input.imageUrl !== undefined ? input.imageUrl.trim() : current.imageUrl,
      isActive: input.isActive ?? current.isActive,
      sortOrder:
        input.sortOrder !== undefined ? Number(input.sortOrder) : current.sortOrder,
      updatedAt: nowIso(),
    };
    mem.categories[idx] = updated;
    // Sync category name/slug onto products
    mem.products = mem.products.map((p) =>
      p.categoryId === id
        ? { ...p, categoryName: updated.name, categorySlug: updated.slug }
        : p
    );
    return updated;
  }

  await ensureMongoSeededIfEmpty();
  const updateFields: Record<string, unknown> = {};
  if (input.name !== undefined) updateFields.name = input.name.trim();
  if (input.slug !== undefined) updateFields.slug = slugifyText(input.slug);
  if (input.description !== undefined)
    updateFields.description = input.description.trim();
  if (input.imageUrl !== undefined) updateFields.imageUrl = input.imageUrl.trim();
  if (input.isActive !== undefined) updateFields.isActive = input.isActive;
  if (input.sortOrder !== undefined)
    updateFields.sortOrder = Number(input.sortOrder);

  const doc = await CategoryModel.findByIdAndUpdate(id, updateFields, {
    new: true,
    runValidators: true,
  });
  if (!doc) throw new Error("Category not found.");

  await ProductModel.updateMany(
    { categoryId: id },
    { categoryName: doc.name, categorySlug: doc.slug }
  );

  return mapCategory(doc);
}

export async function deleteCategory(id: string): Promise<void> {
  if (!isMongoConfigured()) {
    const mem = getMemoryStore();
    if (mem.products.some((p) => p.categoryId === id)) {
      throw new Error(
        "Cannot delete category that still contains products. Reassign products first."
      );
    }
    const idx = mem.categories.findIndex((c) => c.id === id);
    if (idx === -1) throw new Error("Category not found.");
    mem.categories.splice(idx, 1);
    return;
  }

  await ensureMongoSeededIfEmpty();
  const prodCount = await ProductModel.countDocuments({ categoryId: id });
  if (prodCount > 0) {
    throw new Error(
      "Cannot delete category that still contains products. Reassign products first."
    );
  }
  const deleted = await CategoryModel.findByIdAndDelete(id);
  if (!deleted) throw new Error("Category not found.");
}

// ---------- PRODUCTS ----------

export async function listProducts(options?: {
  onlyActive?: boolean;
  categorySlug?: string;
  query?: string;
  sort?: "featured" | "price_asc" | "price_desc" | "newest";
}): Promise<ProductDto[]> {
  const onlyActive = options?.onlyActive ?? false;
  const catSlug = options?.categorySlug?.trim().toLowerCase() || "";
  const q = options?.query?.trim().toLowerCase() || "";
  const sort = options?.sort ?? "featured";

  let items: ProductDto[];

  if (!isMongoConfigured()) {
    items = [...getMemoryStore().products];
  } else {
    await ensureMongoSeededIfEmpty();
    const filter: Record<string, unknown> = {};
    if (onlyActive) filter.status = "active";
    if (catSlug && catSlug !== "all") filter.categorySlug = catSlug;
    const docs = await ProductModel.find(filter).sort({ createdAt: -1 });
    items = docs.map(mapProduct);
  }

  items = items.filter((p) => {
    if (onlyActive && p.status !== "active") return false;
    if (catSlug && catSlug !== "all" && p.categorySlug !== catSlug) return false;
    if (q) {
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  if (sort === "price_asc") {
    items.sort((a, b) => a.price - b.price);
  } else if (sort === "price_desc") {
    items.sort((a, b) => b.price - a.price);
  } else if (sort === "newest") {
    items.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  } else {
    items.sort((a, b) => Number(b.featured) - Number(a.featured));
  }

  return items;
}

export async function getProductBySlug(
  slug: string
): Promise<ProductDto | null> {
  if (!isMongoConfigured()) {
    return (
      getMemoryStore().products.find((p) => p.slug === slug) ?? null
    );
  }

  await ensureMongoSeededIfEmpty();
  const doc = await ProductModel.findOne({ slug });
  return doc ? mapProduct(doc) : null;
}

export async function createProduct(input: {
  title: string;
  slug?: string;
  sku?: string;
  description?: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  categoryId: string;
  images?: string[];
  featured?: boolean;
  status?: ProductStatus;
}): Promise<ProductDto> {
  const title = input.title.trim();
  if (!title) throw new Error("Product title is required.");
  const slug = slugifyText(input.slug?.trim() || title);
  if (!slug) throw new Error("Valid product slug is required.");

  const categories = await listCategories(false);
  const category = categories.find((c) => c.id === input.categoryId);
  if (!category) throw new Error("Selected category does not exist.");

  const price = Number(input.price);
  if (!Number.isFinite(price) || price < 0) {
    throw new Error("Valid product price is required.");
  }

  const stock = Math.max(0, Math.round(Number(input.stock) || 0));
  const compareAt =
    input.compareAtPrice && Number(input.compareAtPrice) > price
      ? Number(input.compareAtPrice)
      : undefined;
  const images = (input.images ?? []).map((u) => u.trim()).filter(Boolean);
  const sku =
    input.sku?.trim() ||
    `YHK-${slug.slice(0, 4).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

  if (!isMongoConfigured()) {
    const mem = getMemoryStore();
    if (mem.products.some((p) => p.slug === slug)) {
      throw new Error(`Product slug "${slug}" already exists.`);
    }
    const created: ProductDto = {
      id: `prod-${Date.now().toString(36)}`,
      title,
      slug,
      sku,
      description: input.description?.trim() || "",
      price,
      compareAtPrice: compareAt,
      stock,
      categoryId: category.id,
      categorySlug: category.slug,
      categoryName: category.name,
      images: images.length > 0 ? images : [category.imageUrl || "/images/commerce-hero.jpg"],
      featured: Boolean(input.featured),
      status: input.status ?? "active",
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    mem.products.unshift(created);
    return created;
  }

  await ensureMongoSeededIfEmpty();
  const doc = await ProductModel.create({
    title,
    slug,
    sku,
    description: input.description?.trim() || "",
    price,
    compareAtPrice: compareAt,
    stock,
    categoryId: category.id,
    categorySlug: category.slug,
    categoryName: category.name,
    images:
      images.length > 0
        ? images
        : [category.imageUrl || "/images/commerce-hero.jpg"],
    featured: Boolean(input.featured),
    status: input.status ?? "active",
  });
  return mapProduct(doc);
}

export async function updateProduct(
  id: string,
  input: Partial<{
    title: string;
    slug: string;
    sku: string;
    description: string;
    price: number;
    compareAtPrice: number | null;
    stock: number;
    categoryId: string;
    images: string[];
    featured: boolean;
    status: ProductStatus;
  }>
): Promise<ProductDto> {
  let resolvedCategory: CategoryDto | undefined;
  if (input.categoryId) {
    const categories = await listCategories(false);
    resolvedCategory = categories.find((c) => c.id === input.categoryId);
    if (!resolvedCategory) throw new Error("Selected category does not exist.");
  }

  if (!isMongoConfigured()) {
    const mem = getMemoryStore();
    const idx = mem.products.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error("Product not found.");
    const current = mem.products[idx];
    const updated: ProductDto = {
      ...current,
      title: input.title !== undefined ? input.title.trim() : current.title,
      slug: input.slug !== undefined ? slugifyText(input.slug) : current.slug,
      sku: input.sku !== undefined ? input.sku.trim() : current.sku,
      description:
        input.description !== undefined
          ? input.description.trim()
          : current.description,
      price: input.price !== undefined ? Number(input.price) : current.price,
      compareAtPrice:
        input.compareAtPrice === null
          ? undefined
          : input.compareAtPrice !== undefined
          ? Number(input.compareAtPrice)
          : current.compareAtPrice,
      stock:
        input.stock !== undefined
          ? Math.max(0, Math.round(Number(input.stock)))
          : current.stock,
      categoryId: resolvedCategory ? resolvedCategory.id : current.categoryId,
      categorySlug: resolvedCategory
        ? resolvedCategory.slug
        : current.categorySlug,
      categoryName: resolvedCategory
        ? resolvedCategory.name
        : current.categoryName,
      images:
        input.images !== undefined
          ? input.images.map((u) => u.trim()).filter(Boolean)
          : current.images,
      featured:
        input.featured !== undefined ? Boolean(input.featured) : current.featured,
      status: input.status ?? current.status,
      updatedAt: nowIso(),
    };
    mem.products[idx] = updated;
    return updated;
  }

  await ensureMongoSeededIfEmpty();
  const updateFields: Record<string, unknown> = {};
  if (input.title !== undefined) updateFields.title = input.title.trim();
  if (input.slug !== undefined) updateFields.slug = slugifyText(input.slug);
  if (input.sku !== undefined) updateFields.sku = input.sku.trim();
  if (input.description !== undefined)
    updateFields.description = input.description.trim();
  if (input.price !== undefined) updateFields.price = Number(input.price);
  if (input.compareAtPrice !== undefined)
    updateFields.compareAtPrice =
      input.compareAtPrice === null ? undefined : Number(input.compareAtPrice);
  if (input.stock !== undefined)
    updateFields.stock = Math.max(0, Math.round(Number(input.stock)));
  if (resolvedCategory) {
    updateFields.categoryId = resolvedCategory.id;
    updateFields.categorySlug = resolvedCategory.slug;
    updateFields.categoryName = resolvedCategory.name;
  }
  if (input.images !== undefined) {
    updateFields.images = input.images.map((u) => u.trim()).filter(Boolean);
  }
  if (input.featured !== undefined) updateFields.featured = Boolean(input.featured);
  if (input.status !== undefined) updateFields.status = input.status;

  const doc = await ProductModel.findByIdAndUpdate(id, updateFields, {
    new: true,
    runValidators: true,
  });
  if (!doc) throw new Error("Product not found.");
  return mapProduct(doc);
}

export async function deleteProduct(id: string): Promise<void> {
  if (!isMongoConfigured()) {
    const mem = getMemoryStore();
    const idx = mem.products.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error("Product not found.");
    mem.products.splice(idx, 1);
    return;
  }

  await ensureMongoSeededIfEmpty();
  const deleted = await ProductModel.findByIdAndDelete(id);
  if (!deleted) throw new Error("Product not found.");
}

// ---------- ORDERS ----------

export async function listOrders(statusFilter?: string): Promise<OrderDto[]> {
  let orders: OrderDto[];

  if (!isMongoConfigured()) {
    orders = [...getMemoryStore().orders].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  } else {
    await ensureMongoSeededIfEmpty();
    const docs =
      statusFilter && statusFilter !== "all"
        ? await OrderModel.find({
            orderStatus: statusFilter as OrderStatus,
          }).sort({ createdAt: -1 })
        : await OrderModel.find().sort({ createdAt: -1 });
    orders = docs.map(mapOrder);
  }

  if (statusFilter && statusFilter !== "all") {
    orders = orders.filter((o) => o.orderStatus === statusFilter);
  }
  return orders;
}

export async function createOrder(input: {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: {
    line1: string;
    city: string;
    postalCode: string;
    country: string;
  };
  paymentMethod: PaymentMethod;
  items: { productId: string; quantity: number }[];
  notes?: string;
}): Promise<OrderDto> {
  if (!input.items || input.items.length === 0) {
    throw new Error("Order must contain at least one item.");
  }

  const allProducts = await listProducts({ onlyActive: true });
  const productMap = new Map(allProducts.map((p) => [p.id, p]));

  const lineItems = input.items.map((reqItem) => {
    const product = productMap.get(reqItem.productId);
    if (!product) {
      throw new Error("One or more items in your cart are no longer available.");
    }
    const qty = Math.max(1, Math.round(Number(reqItem.quantity) || 1));
    if (product.stock < qty) {
      throw new Error(
        `Insufficient stock for "${product.title}" (available: ${product.stock}).`
      );
    }
    return {
      productId: product.id,
      title: product.title,
      slug: product.slug,
      image: product.images[0] || "",
      price: product.price,
      quantity: qty,
    };
  });

  const subtotal = lineItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shippingFee = subtotal >= 150 ? 0 : 12;
  const total = subtotal + shippingFee;
  const orderNumber = `YHK-${Math.floor(1000 + Math.random() * 9000)}-${Date.now()
    .toString(36)
    .slice(-3)
    .toUpperCase()}`;

  if (!isMongoConfigured()) {
    const mem = getMemoryStore();
    for (const item of lineItems) {
      const prod = mem.products.find((p) => p.id === item.productId);
      if (prod) {
        prod.stock = Math.max(0, prod.stock - item.quantity);
      }
    }
    const created: OrderDto = {
      id: `ord-${Date.now().toString(36)}`,
      orderNumber,
      customerName: input.customerName.trim(),
      customerEmail: input.customerEmail.trim(),
      customerPhone: input.customerPhone.trim(),
      shippingAddress: {
        line1: input.shippingAddress.line1.trim(),
        city: input.shippingAddress.city.trim(),
        postalCode: input.shippingAddress.postalCode.trim(),
        country: input.shippingAddress.country.trim(),
      },
      paymentMethod: input.paymentMethod,
      paymentStatus: "pending",
      orderStatus: "pending",
      items: lineItems,
      subtotal,
      shippingFee,
      total,
      notes: input.notes?.trim() || "",
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    mem.orders.unshift(created);
    return created;
  }

  await ensureMongoSeededIfEmpty();
  for (const item of lineItems) {
    await ProductModel.findByIdAndUpdate(item.productId, {
      $inc: { stock: -item.quantity },
    });
  }

  const doc = await OrderModel.create({
    orderNumber,
    customerName: input.customerName.trim(),
    customerEmail: input.customerEmail.trim(),
    customerPhone: input.customerPhone.trim(),
    shippingAddress: {
      line1: input.shippingAddress.line1.trim(),
      city: input.shippingAddress.city.trim(),
      postalCode: input.shippingAddress.postalCode.trim(),
      country: input.shippingAddress.country.trim(),
    },
    paymentMethod: input.paymentMethod,
    paymentStatus: "pending",
    orderStatus: "pending",
    items: lineItems,
    subtotal,
    shippingFee,
    total,
    notes: input.notes?.trim() || "",
  });

  return mapOrder(doc);
}

export async function updateOrderStatus(
  id: string,
  input: {
    orderStatus?: OrderStatus;
    paymentStatus?: PaymentStatus;
  }
): Promise<OrderDto> {
  if (!isMongoConfigured()) {
    const mem = getMemoryStore();
    const idx = mem.orders.findIndex((o) => o.id === id);
    if (idx === -1) throw new Error("Order not found.");
    const updated: OrderDto = {
      ...mem.orders[idx],
      orderStatus: input.orderStatus ?? mem.orders[idx].orderStatus,
      paymentStatus: input.paymentStatus ?? mem.orders[idx].paymentStatus,
      updatedAt: nowIso(),
    };
    mem.orders[idx] = updated;
    return updated;
  }

  await ensureMongoSeededIfEmpty();
  const updateFields: Record<string, unknown> = {};
  if (input.orderStatus) updateFields.orderStatus = input.orderStatus;
  if (input.paymentStatus) updateFields.paymentStatus = input.paymentStatus;

  const doc = await OrderModel.findByIdAndUpdate(id, updateFields, {
    new: true,
    runValidators: true,
  });
  if (!doc) throw new Error("Order not found.");
  return mapOrder(doc);
}

// ---------- DASHBOARD OVERVIEW ----------

export async function getDashboardOverview(): Promise<DashboardOverviewDto> {
  const [categories, products, orders] = await Promise.all([
    listCategories(false),
    listProducts({ onlyActive: false }),
    listOrders(),
  ]);

  const nonCancelledOrders = orders.filter(
    (o) => o.orderStatus !== "cancelled"
  );
  const totalRevenue = nonCancelledOrders.reduce((sum, o) => sum + o.total, 0);
  const pendingOrders = orders.filter(
    (o) => o.orderStatus === "pending" || o.orderStatus === "processing"
  ).length;
  const activeProducts = products.filter((p) => p.status === "active").length;
  const lowStockProducts = products.filter(
    (p) => p.status === "active" && p.stock <= 10
  );

  return {
    storageMode: isMongoConfigured() ? "mongodb" : "memory",
    imagekitConfigured: getImageKitConfig().configured,
    stats: {
      totalRevenue,
      totalOrders: orders.length,
      pendingOrders,
      activeProducts,
      totalProducts: products.length,
      totalCategories: categories.length,
      lowStockCount: lowStockProducts.length,
    },
    recentOrders: orders.slice(0, 6),
    lowStockProducts: lowStockProducts.slice(0, 6),
  };
}
