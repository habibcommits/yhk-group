import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/admin-auth";
import {
  getImageKitAuthParams,
  getImageKitConfig,
  uploadImageAsset,
} from "@/lib/ecommerce/imagekit";

export const dynamic = "force-dynamic";

export function GET(request: NextRequest) {
  const auth = getAuthenticatedAdmin(request);
  if (!auth.valid) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const cfg = getImageKitConfig();
  return NextResponse.json({
    ok: true,
    configured: cfg.configured,
    auth: getImageKitAuthParams(),
  });
}

export async function POST(request: NextRequest) {
  const auth = getAuthenticatedAdmin(request);
  if (!auth.valid) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folder =
      typeof formData.get("folder") === "string"
        ? (formData.get("folder") as string)
        : "/yhk-ecommerce";

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Image file is required." },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Only image files are supported." },
        { status: 400 }
      );
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Image size must be 10 MB or smaller." },
        { status: 400 }
      );
    }

    const uploaded = await uploadImageAsset(file, folder);
    return NextResponse.json({ ok: true, ...uploaded }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Image upload failed.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
