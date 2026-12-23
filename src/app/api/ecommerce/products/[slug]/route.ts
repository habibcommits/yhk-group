import { NextRequest, NextResponse } from "next/server";
import { getProductBySlug, listProducts } from "@/lib/ecommerce/repository";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const product = await getProductBySlug(slug);
    if (!product || product.status !== "active") {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const allInCategory = await listProducts({
      onlyActive: true,
      categorySlug: product.categorySlug,
    });
    const related = allInCategory
      .filter((p) => p.id !== product.id)
      .slice(0, 4);

    return NextResponse.json({ ok: true, product, related });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load product.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
