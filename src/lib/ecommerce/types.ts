export type ProductStatus = "active" | "draft" | "archived";
export type PaymentMethod = "cod" | "bank_transfer";
export type PaymentStatus = "pending" | "paid" | "refunded";
export type OrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface CategoryDto {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  isActive: boolean;
  sortOrder: number;
  productCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductDto {
  id: string;
  title: string;
  slug: string;
  sku: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  images: string[];
  featured: boolean;
  status: ProductStatus;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItemDto {
  productId: string;
  title: string;
  slug: string;
  image: string;
  price: number;
  quantity: number;
}

export interface OrderDto {
  id: string;
  orderNumber: string;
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
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  items: OrderItemDto[];
  subtotal: number;
  shippingFee: number;
  total: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardOverviewDto {
  storageMode: "mongodb" | "memory";
  imagekitConfigured: boolean;
  stats: {
    totalRevenue: number;
    totalOrders: number;
    pendingOrders: number;
    activeProducts: number;
    totalProducts: number;
    totalCategories: number;
    lowStockCount: number;
  };
  recentOrders: OrderDto[];
  lowStockProducts: ProductDto[];
}

export function slugifyText(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}
