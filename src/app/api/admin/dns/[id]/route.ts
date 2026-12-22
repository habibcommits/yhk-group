import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/admin-auth";
import {
  deleteDnsRecord,
  DNS_RECORD_TYPES,
  updateDnsRecord,
  type DnsRecordType,
} from "@/lib/vercel-dns";

export const dynamic = "force-dynamic";

function isDnsRecordType(value: string): value is DnsRecordType {
  return (DNS_RECORD_TYPES as readonly string[]).includes(value);
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = getAuthenticatedAdmin(request);
  if (!auth.valid) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "Missing record ID." }, { status: 400 });
  }

  try {
    const body = await request.json();
    const type =
      typeof body?.type === "string" ? body.type.trim().toUpperCase() : "";
    const name = typeof body?.name === "string" ? body.name : "@";
    const value = typeof body?.value === "string" ? body.value : "";
    const ttl = body?.ttl !== undefined ? Number(body.ttl) : 60;
    const mxPriority =
      body?.mxPriority !== undefined && body?.mxPriority !== ""
        ? Number(body.mxPriority)
        : undefined;
    const comment =
      typeof body?.comment === "string" ? body.comment : undefined;

    if (!isDnsRecordType(type)) {
      return NextResponse.json(
        { error: "Unsupported DNS record type." },
        { status: 400 }
      );
    }

    const updated = await updateDnsRecord(id, {
      type,
      name,
      value,
      ttl,
      mxPriority,
      comment,
    });

    return NextResponse.json({ ok: true, ...updated });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update DNS record.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = getAuthenticatedAdmin(request);
  if (!auth.valid) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "Missing record ID." }, { status: 400 });
  }

  try {
    const deleted = await deleteDnsRecord(id);
    return NextResponse.json({ ok: true, ...deleted });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to delete DNS record.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
