import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/admin-auth";
import { createCategory, listCategories } from "@/lib/ecommerce/repository";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = getAuthenticatedAdmin(request);
  if (!auth.valid) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const categories = await listCategories(false);
    return NextResponse.json({ ok: true, categories });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to list categories.";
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
    const category = await createCategory({
      name: typeof body?.name === "string" ? body.name : "",
      slug: typeof body?.slug === "string" ? body.slug : undefined,
      description:
        typeof body?.description === "string" ? body.description : undefined,
      imageUrl: typeof body?.imageUrl === "string" ? body.imageUrl : undefined,
      isActive:
        typeof body?.isActive === "boolean" ? body.isActive : undefined,
      sortOrder:
        body?.sortOrder !== undefined ? Number(body.sortOrder) : undefined,
    });
    return NextResponse.json({ ok: true, category }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create category.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
