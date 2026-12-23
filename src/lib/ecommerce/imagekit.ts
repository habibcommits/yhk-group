import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

export function getImageKitConfig() {
  const publicKey = process.env.IMAGEKIT_PUBLIC_KEY?.trim() || "";
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY?.trim() || "";
  const urlEndpoint =
    process.env.IMAGEKIT_URL_ENDPOINT?.trim().replace(/\/$/, "") || "";

  return {
    publicKey,
    privateKey,
    urlEndpoint,
    configured: Boolean(publicKey && privateKey && urlEndpoint),
  };
}

export function getImageKitAuthParams() {
  const cfg = getImageKitConfig();
  if (!cfg.configured) {
    return null;
  }

  const token = crypto.randomUUID();
  const expire = Math.floor(Date.now() / 1000) + 60 * 15; // 15 min
  const signature = crypto
    .createHmac("sha1", cfg.privateKey)
    .update(token + String(expire))
    .digest("hex");

  return {
    token,
    expire,
    signature,
    publicKey: cfg.publicKey,
    urlEndpoint: cfg.urlEndpoint,
  };
}

export async function uploadImageAsset(
  file: File,
  folder = "/yhk-ecommerce"
): Promise<{
  url: string;
  fileId: string;
  mode: "imagekit" | "local";
}> {
  const cfg = getImageKitConfig();
  const safeBaseName = file.name
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .replace(/-+/g, "-");
  const fileName = `${Date.now()}-${safeBaseName}`;

  if (cfg.configured) {
    const form = new FormData();
    form.append("file", file);
    form.append("fileName", fileName);
    form.append("folder", folder);
    form.append("useUniqueFileName", "true");

    const authHeader = Buffer.from(`${cfg.privateKey}:`).toString("base64");
    const res = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
      method: "POST",
      headers: {
        Authorization: `Basic ${authHeader}`,
      },
      body: form,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg =
        (data as { message?: string })?.message ||
        `ImageKit upload failed (${res.status})`;
      throw new Error(msg);
    }

    return {
      url: (data as { url: string }).url,
      fileId: (data as { fileId: string }).fileId,
      mode: "imagekit",
    };
  }

  // Local fallback when ImageKit keys are not yet configured
  const uploadsDir = path.join(process.cwd(), "public", "uploads", "ecommerce");
  await fs.mkdir(uploadsDir, { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  const targetPath = path.join(uploadsDir, fileName);
  await fs.writeFile(targetPath, buffer);

  return {
    url: `/uploads/ecommerce/${fileName}`,
    fileId: `local-${fileName}`,
    mode: "local",
  };
}
