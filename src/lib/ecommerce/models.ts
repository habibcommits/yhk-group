import mongoose, { Schema, type Model } from "mongoose";
import type {
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  ProductStatus,
} from "@/lib/ecommerce/types";

export interface ICategory {
  _id: mongoose.Types.ObjectId;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IProduct {
  _id: mongoose.Types.ObjectId;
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
  createdAt: Date;
  updatedAt: Date;
}

export interface IOrder {
  _id: mongoose.Types.ObjectId;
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
  items: {
    productId: string;
    title: string;
    slug: string;
    image: string;
    price: number;
    quantity: number;
  }[];
  subtotal: number;
  shippingFee: number;
  total: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CategorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    description: { type: String, default: "" },
    imageUrl: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const ProductSchema = new Schema<IProduct>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    sku: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, min: 0 },
    stock: { type: Number, required: true, default: 0, min: 0 },
    categoryId: { type: String, required: true },
    categorySlug: { type: String, required: true },
    categoryName: { type: String, required: true },
    images: { type: [String], default: [] },
    featured: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["active", "draft", "archived"],
      default: "active",
    },
  },
  { timestamps: true }
);

const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true },
    customerName: { type: String, required: true, trim: true },
    customerEmail: { type: String, required: true, trim: true },
    customerPhone: { type: String, required: true, trim: true },
    shippingAddress: {
      line1: { type: String, required: true },
      city: { type: String, required: true },
      postalCode: { type: String, required: true },
      country: { type: String, required: true },
    },
    paymentMethod: {
      type: String,
      enum: ["cod", "bank_transfer"],
      default: "cod",
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "refunded"],
      default: "pending",
    },
    orderStatus: {
      type: String,
      enum: ["pending", "processing", "shipped", "delivered", "cancelled"],
      default: "pending",
    },
    items: [
      {
        productId: { type: String, required: true },
        title: { type: String, required: true },
        slug: { type: String, required: true },
        image: { type: String, default: "" },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true, min: 1 },
      },
    ],
    subtotal: { type: Number, required: true },
    shippingFee: { type: Number, required: true, default: 0 },
    total: { type: Number, required: true },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

export const CategoryModel: Model<ICategory> =
  mongoose.models.YhkCategory ||
  mongoose.model<ICategory>("YhkCategory", CategorySchema);

export const ProductModel: Model<IProduct> =
  mongoose.models.YhkProduct ||
  mongoose.model<IProduct>("YhkProduct", ProductSchema);

export const OrderModel: Model<IOrder> =
  mongoose.models.YhkOrder ||
  mongoose.model<IOrder>("YhkOrder", OrderSchema);
