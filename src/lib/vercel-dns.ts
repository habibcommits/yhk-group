import { ROOT_DOMAIN } from "@/config/domains";

export const DNS_RECORD_TYPES = [
  "A",
  "AAAA",
  "ALIAS",
  "CAA",
  "CNAME",
  "HTTPS",
  "MX",
  "TXT",
  "NS",
] as const;

export type DnsRecordType = (typeof DNS_RECORD_TYPES)[number];

export interface DnsRecordItem {
  id: string;
  name: string;
  type: string;
  value: string;
  ttl: number;
  mxPriority?: number;
  comment?: string;
  createdAt?: number;
  updatedAt?: number;
  creator?: string;
}

export interface CreateDnsRecordInput {
  name: string;
  type: DnsRecordType;
  value: string;
  ttl?: number;
  mxPriority?: number;
  comment?: string;
}

export type DnsBackendMode = "vercel" | "preview";

function getVercelConfig() {
  const token = process.env.VERCEL_API_TOKEN?.trim() || "";
  const teamId = process.env.VERCEL_TEAM_ID?.trim() || "";
  const domain = process.env.VERCEL_DNS_DOMAIN?.trim() || ROOT_DOMAIN;
  return { token, teamId, domain };
}

export function getDnsStatusSummary() {
  const { token, teamId, domain } = getVercelConfig();
  return {
    domain,
    teamIdConfigured: Boolean(teamId),
    mode: (token ? "vercel" : "preview") as DnsBackendMode,
  };
}

/**
 * Normalizes user-entered hostnames for Vercel's DNS API:
 * - "@" or empty -> "" (apex)
 * - "studio.yhkgroup.com" -> "studio"
 * - "yhkgroup.com" -> ""
 */
export function normalizeDnsName(rawName: string, domain: string): string {
  const trimmed = rawName.trim().toLowerCase().replace(/\.$/, "");
  if (!trimmed || trimmed === "@" || trimmed === domain.toLowerCase()) {
    return "";
  }
  const suffix = `.${domain.toLowerCase()}`;
  if (trimmed.endsWith(suffix)) {
    return trimmed.slice(0, -suffix.length);
  }
  return trimmed;
}

// Local preview store used only when VERCEL_API_TOKEN is not configured yet.
const previewStore: DnsRecordItem[] = [
  {
    id: "preview-apex-a",
    name: "",
    type: "A",
    value: "76.76.21.21",
    ttl: 60,
    comment: "Vercel Apex A record (preview placeholder)",
  },
  {
    id: "preview-wildcard-cname",
    name: "*",
    type: "CNAME",
    value: "cname.vercel-dns.com",
    ttl: 60,
    comment: "Wildcard subdomain routing for studio/digital/commerce/ventures",
  },
  {
    id: "preview-www-cname",
    name: "www",
    type: "CNAME",
    value: "cname.vercel-dns.com",
    ttl: 60,
    comment: "www alias",
  },
];

function buildVercelUrl(path: string, teamId: string, extraQuery = ""): string {
  const params = new URLSearchParams(extraQuery);
  if (teamId) params.set("teamId", teamId);
  const qs = params.toString();
  return `https://api.vercel.com${path}${qs ? `?${qs}` : ""}`;
}

async function parseVercelResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const errMsg =
      (data as { error?: { message?: string }; message?: string })?.error
        ?.message ||
      (data as { message?: string })?.message ||
      `Vercel DNS API error (${res.status})`;
    throw new Error(errMsg);
  }
  return data as T;
}

export async function listDnsRecords(): Promise<{
  mode: DnsBackendMode;
  domain: string;
  records: DnsRecordItem[];
}> {
  const { token, teamId, domain } = getVercelConfig();

  if (!token) {
    return {
      mode: "preview",
      domain,
      records: [...previewStore],
    };
  }

  const url = buildVercelUrl(
    `/v4/domains/${encodeURIComponent(domain)}/records`,
    teamId,
    "limit=100"
  );
  const res = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  const data = await parseVercelResponse<{ records?: DnsRecordItem[] }>(res);
  return {
    mode: "vercel",
    domain,
    records: data.records ?? [],
  };
}

export async function createDnsRecord(
  input: CreateDnsRecordInput
): Promise<{ mode: DnsBackendMode; record: DnsRecordItem }> {
  const { token, teamId, domain } = getVercelConfig();
  const normalizedName = normalizeDnsName(input.name, domain);
  const cleanValue = input.value.trim();
  const ttl = Math.max(60, Math.min(86400, Number(input.ttl) || 60));

  if (!cleanValue) {
    throw new Error("Record value is required.");
  }

  const payload: Record<string, unknown> = {
    name: normalizedName,
    type: input.type,
    value: cleanValue,
    ttl,
  };

  if (input.type === "MX") {
    payload.mxPriority =
      typeof input.mxPriority === "number" && Number.isFinite(input.mxPriority)
        ? Math.max(0, Math.round(input.mxPriority))
        : 10;
  }

  if (input.comment?.trim()) {
    payload.comment = input.comment.trim().slice(0, 500);
  }

  if (!token) {
    const newItem: DnsRecordItem = {
      id: `preview-${Date.now().toString(36)}`,
      name: normalizedName,
      type: input.type,
      value: cleanValue,
      ttl,
      mxPriority:
        input.type === "MX" ? (payload.mxPriority as number) : undefined,
      comment: input.comment?.trim() || undefined,
      createdAt: Date.now(),
    };
    previewStore.unshift(newItem);
    return { mode: "preview", record: newItem };
  }

  const url = buildVercelUrl(
    `/v2/domains/${encodeURIComponent(domain)}/records`,
    teamId
  );
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const created = await parseVercelResponse<{ uid?: string; id?: string }>(res);
  return {
    mode: "vercel",
    record: {
      id: created.uid ?? created.id ?? `rec-${Date.now()}`,
      name: normalizedName,
      type: input.type,
      value: cleanValue,
      ttl,
      mxPriority:
        input.type === "MX" ? (payload.mxPriority as number) : undefined,
      comment: input.comment?.trim() || undefined,
    },
  };
}

export async function updateDnsRecord(
  recordId: string,
  input: CreateDnsRecordInput
): Promise<{ mode: DnsBackendMode; record: DnsRecordItem }> {
  const { token, teamId, domain } = getVercelConfig();
  const normalizedName = normalizeDnsName(input.name, domain);
  const cleanValue = input.value.trim();
  const ttl = Math.max(60, Math.min(86400, Number(input.ttl) || 60));

  if (!cleanValue) {
    throw new Error("Record value is required.");
  }

  if (!token) {
    const idx = previewStore.findIndex((r) => r.id === recordId);
    if (idx === -1) {
      throw new Error("DNS record not found in preview store.");
    }
    const updated: DnsRecordItem = {
      ...previewStore[idx],
      name: normalizedName,
      type: input.type,
      value: cleanValue,
      ttl,
      mxPriority:
        input.type === "MX"
          ? Math.max(0, Math.round(Number(input.mxPriority ?? 10)))
          : undefined,
      comment: input.comment?.trim() || undefined,
      updatedAt: Date.now(),
    };
    previewStore[idx] = updated;
    return { mode: "preview", record: updated };
  }

  const payload: Record<string, unknown> = {
    name: normalizedName,
    type: input.type,
    value: cleanValue,
    ttl,
    comment: input.comment?.trim() || "",
  };

  if (input.type === "MX") {
    payload.mxPriority =
      typeof input.mxPriority === "number" && Number.isFinite(input.mxPriority)
        ? Math.max(0, Math.round(input.mxPriority))
        : 10;
  }

  const url = buildVercelUrl(
    `/v1/domains/records/${encodeURIComponent(recordId)}`,
    teamId
  );
  const res = await fetch(url, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const updated = await parseVercelResponse<DnsRecordItem>(res);
  return { mode: "vercel", record: updated };
}

export async function deleteDnsRecord(
  recordId: string
): Promise<{ mode: DnsBackendMode }> {
  const { token, teamId, domain } = getVercelConfig();

  if (!token) {
    const idx = previewStore.findIndex((r) => r.id === recordId);
    if (idx === -1) {
      throw new Error("DNS record not found in preview store.");
    }
    previewStore.splice(idx, 1);
    return { mode: "preview" };
  }

  const url = buildVercelUrl(
    `/v2/domains/${encodeURIComponent(domain)}/records/${encodeURIComponent(
      recordId
    )}`,
    teamId
  );
  const res = await fetch(url, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  await parseVercelResponse<Record<string, unknown>>(res);
  return { mode: "vercel" };
}
