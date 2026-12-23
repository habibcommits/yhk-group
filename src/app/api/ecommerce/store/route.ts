import { NextRequest, NextResponse } from "next/server";
import { listCategories, listProducts } from "@/lib/ecommerce/repository";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const categorySlug = searchParams.get("category") || undefined;
    const query = searchParams.get("q") || undefined;
    const sortParam = searchParams.get("sort");
    const sort =
      sortParam === "price_asc" ||
      sortParam === "price_desc" ||
      sortParam === "newest"
        ? sortParam
        : "featured";

    const [categories, products] = await Promise.all([
      listCategories(true),
      listProducts({ onlyActive: true, categorySlug, query, sort }),
    ]);

    return NextResponse.json({
      ok: true,
      categories,
      products,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load store data.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
