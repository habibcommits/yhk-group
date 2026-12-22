import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/admin-auth";
import {
  createDnsRecord,
  DNS_RECORD_TYPES,
  listDnsRecords,
  type DnsRecordType,
} from "@/lib/vercel-dns";

export const dynamic = "force-dynamic";

function isDnsRecordType(value: string): value is DnsRecordType {
  return (DNS_RECORD_TYPES as readonly string[]).includes(value);
}

export async function GET(request: NextRequest) {
  const auth = getAuthenticatedAdmin(request);
  if (!auth.valid) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await listDnsRecords();
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to fetch DNS records.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

export async function POST(request: NextRequest) {
  const auth = getAuthenticatedAdmin(request);
  if (!auth.valid) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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

    if (!value.trim()) {
      return NextResponse.json(
        { error: "Record value / target is required." },
        { status: 400 }
      );
    }

    const created = await createDnsRecord({
      type,
      name,
      value,
      ttl,
      mxPriority,
      comment,
    });

    return NextResponse.json({ ok: true, ...created }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create DNS record.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
