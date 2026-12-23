import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/admin-auth";
import { createProduct, listProducts } from "@/lib/ecommerce/repository";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = getAuthenticatedAdmin(request);
  if (!auth.valid) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const query = request.nextUrl.searchParams.get("q") || undefined;
    const categorySlug =
      request.nextUrl.searchParams.get("category") || undefined;
    const products = await listProducts({
      onlyActive: false,
      query,
      categorySlug,
      sort: "newest",
    });
    return NextResponse.json({ ok: true, products });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to list products.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = getAuthenticatedAdmin(request);
  if (!auth.valid) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const product = await createProduct({
      title: typeof body?.title === "string" ? body.title : "",
      slug: typeof body?.slug === "string" ? body.slug : undefined,
      sku: typeof body?.sku === "string" ? body.sku : undefined,
      description:
        typeof body?.description === "string" ? body.description : undefined,
      price: Number(body?.price),
      compareAtPrice:
        body?.compareAtPrice !== undefined && body?.compareAtPrice !== ""
          ? Number(body.compareAtPrice)
          : undefined,
      stock: Number(body?.stock ?? 0),
      categoryId: typeof body?.categoryId === "string" ? body.categoryId : "",
      images: Array.isArray(body?.images) ? body.images : [],
      featured: Boolean(body?.featured),
      status:
        body?.status === "draft" || body?.status === "archived"
          ? body.status
          : "active",
    });
    return NextResponse.json({ ok: true, product }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create product.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
