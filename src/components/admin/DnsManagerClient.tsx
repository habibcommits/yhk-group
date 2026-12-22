"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Lock,
  LogOut,
  Mail,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Server,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { OfficialLogo } from "@/components/brand/OfficialLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import {
  DNS_RECORD_TYPES,
  type DnsBackendMode,
  type DnsRecordItem,
  type DnsRecordType,
} from "@/lib/vercel-dns";

interface AuthStatusResponse {
  authenticated: boolean;
  username?: string;
  usingDefaultCredentials: boolean;
  dnsStatus: {
    domain: string;
    teamIdConfigured: boolean;
    mode: DnsBackendMode;
  };
}

interface DnsPreset {
  id: string;
  label: string;
  category: "gsc" | "mail" | "routing";
  type: DnsRecordType;
  name: string;
  value: string;
  mxPriority?: number;
  ttl: number;
  comment: string;
}

const DNS_PRESETS: DnsPreset[] = [
  {
    id: "gsc-root",
    label: "Google Search Console (Root TXT)",
    category: "gsc",
    type: "TXT",
    name: "@",
    value: "google-site-verification=PASTE_YOUR_GSC_TOKEN_HERE",
    ttl: 300,
    comment: "Google Search Console domain verification",
  },
  {
    id: "gsc-studio",
    label: "GSC Subdomain TXT (studio)",
    category: "gsc",
    type: "TXT",
    name: "studio",
    value: "google-site-verification=PASTE_YOUR_SUBDOMAIN_TOKEN_HERE",
    ttl: 300,
    comment: "Google Search Console verification for studio subdomain",
  },
  {
    id: "mx-google",
    label: "Google Workspace MX",
    category: "mail",
    type: "MX",
    name: "@",
    value: "smtp.google.com",
    mxPriority: 1,
    ttl: 3600,
    comment: "Google Workspace primary MX",
  },
  {
    id: "mx-hostinger",
    label: "Hostinger / Custom Mail MX",
    category: "mail",
    type: "MX",
    name: "@",
    value: "mx1.hostinger.com",
    mxPriority: 5,
    ttl: 3600,
    comment: "Mail server MX record",
  },
  {
    id: "spf-txt",
    label: "SPF Email Record (TXT)",
    category: "mail",
    type: "TXT",
    name: "@",
    value: "v=spf1 include:_spf.google.com ~all",
    ttl: 3600,
    comment: "SPF sender authorization",
  },
  {
    id: "dmarc-txt",
    label: "DMARC Record (_dmarc TXT)",
    category: "mail",
    type: "TXT",
    name: "_dmarc",
    value: "v=DMARC1; p=none; rua=mailto:postmaster@yhkgroup.com",
    ttl: 3600,
    comment: "DMARC email policy",
  },
  {
    id: "dkim-txt",
    label: "DKIM Selector (TXT)",
    category: "mail",
    type: "TXT",
    name: "google._domainkey",
    value: "v=DKIM1; k=rsa; p=PASTE_PUBLIC_DKIM_KEY",
    ttl: 3600,
    comment: "DKIM signing key",
  },
  {
    id: "vercel-wildcard",
    label: "Vercel Wildcard Subdomain (*)",
    category: "routing",
    type: "CNAME",
    name: "*",
    value: "cname.vercel-dns.com",
    ttl: 60,
    comment: "Wildcard subdomain routing on Vercel",
  },
];

export function DnsManagerClient() {
  const [authLoading, setAuthLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminUser, setAdminUser] = useState<string>("admin");
  const [usingDefaults, setUsingDefaults] = useState(true);
  const [domain, setDomain] = useState("yhkgroup.com");
  const [mode, setMode] = useState<DnsBackendMode>("preview");

  // Login form state
  const [loginUsername, setLoginUsername] = useState("admin");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginBusy, setLoginBusy] = useState(false);

  // Records state
  const [records, setRecords] = useState<DnsRecordItem[]>([]);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [recordsError, setRecordsError] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Filter state
  const [typeFilter, setTypeFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Create / Edit record form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [recType, setRecType] = useState<DnsRecordType>("TXT");
  const [recName, setRecName] = useState("@");
  const [recValue, setRecValue] = useState("");
  const [recPriority, setRecPriority] = useState("10");
  const [recTtl, setRecTtl] = useState("300");
  const [recComment, setRecComment] = useState("");
  const [savingRecord, setSavingRecord] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadRecords = useCallback(async () => {
    setRecordsLoading(true);
    setRecordsError(null);
    try {
      const res = await fetch("/api/admin/dns", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          setAuthenticated(false);
          return;
        }
        setRecordsError(data.error || "Failed to load DNS records.");
      } else {
        setRecords(data.records ?? []);
        setMode(data.mode ?? "preview");
        if (data.domain) setDomain(data.domain);
      }
    } catch {
      setRecordsError("Network error while fetching DNS records.");
    } finally {
      setRecordsLoading(false);
    }
  }, []);

  const checkAuth = useCallback(async () => {
    setAuthLoading(true);
    try {
      const res = await fetch("/api/admin/auth", { cache: "no-store" });
      const data = (await res.json()) as AuthStatusResponse;
      setAuthenticated(Boolean(data.authenticated));
      if (data.username) setAdminUser(data.username);
      setUsingDefaults(Boolean(data.usingDefaultCredentials));
      if (data.dnsStatus) {
        setDomain(data.dnsStatus.domain);
        setMode(data.dnsStatus.mode);
      }
      if (data.authenticated) {
        await loadRecords();
      }
    } catch {
      setAuthenticated(false);
    } finally {
      setAuthLoading(false);
    }
  }, [loadRecords]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginBusy(true);
    setLoginError(null);

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: loginUsername,
          password: loginPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "Sign in failed.");
      } else {
        setAuthenticated(true);
        setAdminUser(data.username || loginUsername);
        setUsingDefaults(Boolean(data.usingDefaultCredentials));
        setLoginPassword("");
        if (data.dnsStatus) {
          setDomain(data.dnsStatus.domain);
          setMode(data.dnsStatus.mode);
        }
        await loadRecords();
      }
    } catch {
      setLoginError("Network error while signing in.");
    } finally {
      setLoginBusy(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
    setRecords([]);
    setEditingId(null);
    setActionNotice(null);
  }

  function applyPreset(preset: DnsPreset) {
    setEditingId(null);
    setRecType(preset.type);
    setRecName(preset.name);
    setRecValue(preset.value);
    setRecPriority(String(preset.mxPriority ?? 10));
    setRecTtl(String(preset.ttl));
    setRecComment(preset.comment);
    setRecordsError(null);
    setActionNotice(`Preset loaded: ${preset.label}`);
  }

  function startEdit(record: DnsRecordItem) {
    setEditingId(record.id);
    setRecType((record.type as DnsRecordType) || "TXT");
    setRecName(record.name || "@");
    setRecValue(record.value);
    setRecPriority(String(record.mxPriority ?? 10));
    setRecTtl(String(record.ttl || 60));
    setRecComment(record.comment || "");
    setRecordsError(null);
    setActionNotice(`Editing ${record.type} record (${record.name || "@"})`);
  }

  function resetForm() {
    setEditingId(null);
    setRecType("TXT");
    setRecName("@");
    setRecValue("");
    setRecPriority("10");
    setRecTtl("300");
    setRecComment("");
  }

  async function handleSaveRecord(e: React.FormEvent) {
    e.preventDefault();
    setSavingRecord(true);
    setRecordsError(null);
    setActionNotice(null);

    const payload = {
      type: recType,
      name: recName.trim() || "@",
      value: recValue.trim(),
      ttl: Number(recTtl) || 60,
      mxPriority: recType === "MX" ? Number(recPriority) || 10 : undefined,
      comment: recComment.trim() || undefined,
    };

    try {
      const endpoint = editingId
        ? `/api/admin/dns/${encodeURIComponent(editingId)}`
        : "/api/admin/dns";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setRecordsError(data.error || "Unable to save DNS record.");
      } else {
        setActionNotice(
          editingId
            ? `Updated ${payload.type} record for ${payload.name}.`
            : `Added ${payload.type} record for ${payload.name}.`
        );
        resetForm();
        await loadRecords();
      }
    } catch {
      setRecordsError("Network error while saving DNS record.");
    } finally {
      setSavingRecord(false);
    }
  }

  async function handleDeleteRecord(record: DnsRecordItem) {
    setDeletingId(record.id);
    setRecordsError(null);
    setActionNotice(null);
    try {
      const res = await fetch(
        `/api/admin/dns/${encodeURIComponent(record.id)}`,
        {
          method: "DELETE",
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setRecordsError(data.error || "Failed to delete DNS record.");
      } else {
        if (editingId === record.id) resetForm();
        setActionNotice(
          `Deleted ${record.type} record (${record.name || "@"}).`
        );
        await loadRecords();
      }
    } catch {
      setRecordsError("Network error while deleting DNS record.");
    } finally {
      setDeletingId(null);
    }
  }

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((rec) => {
      if (typeFilter === "ROUTING" && !["A", "AAAA", "CNAME", "ALIAS"].includes(rec.type)) {
        return false;
      }
      if (typeFilter === "MX" && rec.type !== "MX") {
        return false;
      }
      if (typeFilter === "TXT" && rec.type !== "TXT") {
        return false;
      }
      if (
        typeFilter === "OTHER" &&
        ["A", "AAAA", "CNAME", "ALIAS", "MX", "TXT"].includes(rec.type)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        rec.name.toLowerCase().includes(q) ||
        rec.value.toLowerCase().includes(q) ||
        rec.type.toLowerCase().includes(q) ||
        (rec.comment || "").toLowerCase().includes(q)
      );
    });
  }, [records, typeFilter, searchQuery]);

  function formatFqdn(name: string) {
    if (!name || name === "@") return domain;
    return `${name}.${domain}`;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-[#0F172A] transition-colors duration-200 dark:bg-[#0B1120] dark:text-white">
      {/* Admin Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-[#0B1120]/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="flex items-center transition-opacity hover:opacity-85"
            >
              <OfficialLogo
                brand="group"
                layout="horizontal"
                surface="adaptive"
                className="h-6 w-auto"
              />
            </Link>
            <span className="hidden h-4 w-px bg-slate-200 dark:bg-slate-800 sm:inline-block" />
            <span className="hidden font-mono text-xs text-slate-500 dark:text-slate-400 sm:inline">
              DNS Records Manager
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Site</span>
            </Link>
            <ThemeToggle />
            {authenticated && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign out</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {authLoading ? (
          <div className="mx-auto max-w-md rounded-md border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-[#0F172A] dark:text-slate-400">
            Verifying administrator session...
          </div>
        ) : !authenticated ? (
          /* Sign-In Card */
          <div className="mx-auto max-w-md">
            <div className="rounded-md border border-slate-200 bg-white p-7 dark:border-slate-800 dark:bg-[#0F172A] sm:p-8">
              <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-wider text-[#6366F1]">
                <Lock className="h-3.5 w-3.5" />
                <span>Administrator Access</span>
              </div>
              <h1 className="mt-2 font-display text-2xl font-bold text-[#0F172A] dark:text-white">
                Vercel DNS Records Manager
              </h1>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Sign in to manage MX mail records, Google Search Console TXT
                verification, SPF/DKIM/DMARC, and subdomain records for{" "}
                <span className="font-mono">{domain}</span>.
              </p>

              <form onSubmit={handleLogin} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="admin-username"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Username
                  </label>
                  <input
                    id="admin-username"
                    type="text"
                    required
                    autoComplete="username"
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#6366F1] focus:outline-none focus:ring-1 focus:ring-[#6366F1] dark:border-slate-700 dark:bg-[#0B1120] dark:text-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Password
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    required
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter admin password"
                    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#6366F1] focus:outline-none focus:ring-1 focus:ring-[#6366F1] dark:border-slate-700 dark:bg-[#0B1120] dark:text-white"
                  />
                </div>

                {loginError && (
                  <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-300">
                    {loginError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loginBusy}
                  className="w-full rounded-md bg-[#0F172A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#6366F1] disabled:opacity-60 dark:bg-white dark:text-[#0F172A] dark:hover:bg-[#6366F1] dark:hover:text-white"
                >
                  {loginBusy ? "Signing in..." : "Sign in to DNS Manager"}
                </button>
              </form>

              {usingDefaults && (
                <p className="mt-5 border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  Default initial login is{" "}
                  <span className="font-mono font-semibold text-[#0F172A] dark:text-slate-200">
                    admin / admin
                  </span>
                  . Set{" "}
                  <span className="font-mono">ADMIN_USERNAME</span>,{" "}
                  <span className="font-mono">ADMIN_PASSWORD</span>, and{" "}
                  <span className="font-mono">DNS_ADMIN_SECRET</span> in Vercel
                  before production use.
                </p>
              )}
            </div>
          </div>
        ) : (
          /* Authenticated DNS Manager Workspace */
          <div className="space-y-8">
            {/* Status Header & Notices */}
            <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800 md:flex-row md:items-end">
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-[#6366F1]">
                  Vercel Nameservers · {domain}
                </p>
                <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
                  DNS &amp; Mail Records
                </h1>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  Signed in as <span className="font-mono">{adminUser}</span>.
                  Manage TXT, MX, SPF, DKIM, DMARC, CNAME, and A records.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span
                  className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 font-mono text-xs ${
                    mode === "vercel"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                      : "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      mode === "vercel" ? "bg-emerald-500" : "bg-amber-500"
                    }`}
                  />
                  {mode === "vercel"
                    ? "Live Vercel DNS API Connected"
                    : "Local Preview Store (Add VERCEL_API_TOKEN)"}
                </span>

                <button
                  type="button"
                  onClick={loadRecords}
                  disabled={recordsLoading}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${
                      recordsLoading ? "animate-spin" : ""
                    }`}
                  />
                  <span>Refresh</span>
                </button>
              </div>
            </div>

            {/* Security / Env Setup Alerts */}
            {(usingDefaults || mode === "preview") && (
              <div className="grid gap-4 lg:grid-cols-2">
                {mode === "preview" && (
                  <div className="flex items-start gap-3 rounded-md border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                    <Server className="mt-0.5 h-4 w-4 shrink-0" />
                    <div>
                      <p className="font-semibold">
                        VERCEL_API_TOKEN is not configured yet
                      </p>
                      <p className="mt-1">
                        Create a token in{" "}
                        <span className="font-mono">
                          Vercel → Account Settings → Tokens
                        </span>{" "}
                        and add <span className="font-mono">VERCEL_API_TOKEN</span>{" "}
                        (plus <span className="font-mono">VERCEL_TEAM_ID</span>{" "}
                        if on a team) in your Vercel Environment Variables to
                        sync live DNS records.
                      </p>
                    </div>
                  </div>
                )}

                {usingDefaults && (
                  <div className="flex items-start gap-3 rounded-md border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-[#0F172A] dark:text-slate-300">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                    <div>
                      <p className="font-semibold text-[#0F172A] dark:text-white">
                        Using default admin credentials
                      </p>
                      <p className="mt-1">
                        Before exposing <span className="font-mono">/admin/dns</span>{" "}
                        publicly, set strong{" "}
                        <span className="font-mono">ADMIN_USERNAME</span>,{" "}
                        <span className="font-mono">ADMIN_PASSWORD</span>, and{" "}
                        <span className="font-mono">DNS_ADMIN_SECRET</span> in
                        Vercel Environment Variables.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="grid gap-8 lg:grid-cols-12">
              {/* Left Column: Presets + Add/Edit Form */}
              <div className="space-y-6 lg:col-span-5">
                {/* One-Click Presets */}
                <div className="rounded-md border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F172A]">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                    <h2 className="font-display text-sm font-bold text-[#0F172A] dark:text-white">
                      Quick Templates
                    </h2>
                    <span className="font-mono text-[11px] text-slate-400">
                      Click to pre-fill
                    </span>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div>
                      <p className="mb-2 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#6366F1]">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        <span>Google Search Console</span>
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {DNS_PRESETS.filter((p) => p.category === "gsc").map(
                          (preset) => (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => applyPreset(preset)}
                              className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-[#6366F1] hover:text-[#0F172A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-[#6366F1]"
                            >
                              {preset.label}
                            </button>
                          )
                        )}
                      </div>
                    </div>

                    <div>
                      <p className="mb-2 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#6366F1]">
                        <Mail className="h-3.5 w-3.5" />
                        <span>Mail &amp; Authentication</span>
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {DNS_PRESETS.filter((p) => p.category === "mail").map(
                          (preset) => (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => applyPreset(preset)}
                              className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-[#6366F1] hover:text-[#0F172A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-[#6366F1]"
                            >
                              {preset.label}
                            </button>
                          )
                        )}
                      </div>
                    </div>

                    <div>
                      <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                        Subdomain Routing
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {DNS_PRESETS.filter(
                          (p) => p.category === "routing"
                        ).map((preset) => (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => applyPreset(preset)}
                            className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-[#6366F1] hover:text-[#0F172A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-[#6366F1]"
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Add / Edit Record Form */}
                <div className="rounded-md border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0F172A]">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                    <h2 className="font-display text-base font-bold text-[#0F172A] dark:text-white">
                      {editingId ? "Edit DNS Record" : "Add DNS Record"}
                    </h2>
                    {editingId && (
                      <button
                        type="button"
                        onClick={resetForm}
                        className="text-xs font-medium text-slate-500 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white"
                      >
                        Cancel edit
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleSaveRecord} className="mt-4 space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="dns-type"
                          className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                        >
                          Record Type
                        </label>
                        <select
                          id="dns-type"
                          value={recType}
                          onChange={(e) =>
                            setRecType(e.target.value as DnsRecordType)
                          }
                          className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#6366F1] focus:outline-none focus:ring-1 focus:ring-[#6366F1] dark:border-slate-700 dark:bg-[#0B1120] dark:text-white"
                        >
                          {DNS_RECORD_TYPES.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="dns-ttl"
                          className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                        >
                          TTL (seconds)
                        </label>
                        <select
                          id="dns-ttl"
                          value={recTtl}
                          onChange={(e) => setRecTtl(e.target.value)}
                          className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#6366F1] focus:outline-none focus:ring-1 focus:ring-[#6366F1] dark:border-slate-700 dark:bg-[#0B1120] dark:text-white"
                        >
                          <option value="60">60 (1 min)</option>
                          <option value="300">300 (5 min)</option>
                          <option value="3600">3600 (1 hr)</option>
                          <option value="86400">86400 (24 hr)</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="dns-name"
                          className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                        >
                          Name / Host
                        </label>
                        <span className="font-mono text-[11px] text-slate-400">
                          {formatFqdn(recName)}
                        </span>
                      </div>
                      <input
                        id="dns-name"
                        type="text"
                        value={recName}
                        onChange={(e) => setRecName(e.target.value)}
                        placeholder="@ for root, or studio, _dmarc, *"
                        className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-[#0F172A] focus:border-[#6366F1] focus:outline-none focus:ring-1 focus:ring-[#6366F1] dark:border-slate-700 dark:bg-[#0B1120] dark:text-white"
                      />
                    </div>

                    {recType === "MX" && (
                      <div>
                        <label
                          htmlFor="dns-priority"
                          className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                        >
                          MX Priority
                        </label>
                        <input
                          id="dns-priority"
                          type="number"
                          min={0}
                          max={65535}
                          required
                          value={recPriority}
                          onChange={(e) => setRecPriority(e.target.value)}
                          className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-[#0F172A] focus:border-[#6366F1] focus:outline-none focus:ring-1 focus:ring-[#6366F1] dark:border-slate-700 dark:bg-[#0B1120] dark:text-white"
                        />
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="dns-value"
                        className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                      >
                        Value / Target
                      </label>
                      <textarea
                        id="dns-value"
                        rows={3}
                        required
                        value={recValue}
                        onChange={(e) => setRecValue(e.target.value)}
                        placeholder="e.g. google-site-verification=... or smtp.google.com"
                        className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-xs leading-relaxed text-[#0F172A] focus:border-[#6366F1] focus:outline-none focus:ring-1 focus:ring-[#6366F1] dark:border-slate-700 dark:bg-[#0B1120] dark:text-white"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="dns-comment"
                        className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                      >
                        Comment (Optional)
                      </label>
                      <input
                        id="dns-comment"
                        type="text"
                        value={recComment}
                        onChange={(e) => setRecComment(e.target.value)}
                        placeholder="e.g. Google Search Console verification"
                        className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#6366F1] focus:outline-none focus:ring-1 focus:ring-[#6366F1] dark:border-slate-700 dark:bg-[#0B1120] dark:text-white"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={savingRecord}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#0F172A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#6366F1] disabled:opacity-60 dark:bg-white dark:text-[#0F172A] dark:hover:bg-[#6366F1] dark:hover:text-white"
                    >
                      <Plus className="h-4 w-4" />
                      <span>
                        {savingRecord
                          ? "Saving..."
                          : editingId
                          ? "Update DNS Record"
                          : "Add DNS Record"}
                      </span>
                    </button>
                  </form>
                </div>
              </div>

              {/* Right Column: Live Records Table */}
              <div className="space-y-4 lg:col-span-7">
                {actionNotice && (
                  <div className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{actionNotice}</span>
                  </div>
                )}

                {recordsError && (
                  <div className="rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-300">
                    {recordsError}
                  </div>
                )}

                <div className="overflow-hidden rounded-md border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0F172A]">
                  {/* Filters Header */}
                  <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-4 dark:border-slate-800 sm:flex-row sm:items-center">
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { key: "ALL", label: `All (${records.length})` },
                        { key: "TXT", label: "TXT" },
                        { key: "MX", label: "MX" },
                        { key: "ROUTING", label: "A / CNAME" },
                        { key: "OTHER", label: "Other" },
                      ].map((tab) => (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => setTypeFilter(tab.key)}
                          className={`rounded-md px-2.5 py-1 font-mono text-xs transition-colors ${
                            typeFilter === tab.key
                              ? "bg-[#0F172A] font-semibold text-white dark:bg-[#6366F1]"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    <div className="relative sm:w-56">
                      <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search host or value..."
                        className="w-full rounded-md border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-[#0F172A] focus:border-[#6366F1] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#0B1120] dark:text-white"
                      />
                    </div>
                  </div>

                  {/* Records List */}
                  {filteredRecords.length === 0 ? (
                    <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
                      {recordsLoading
                        ? "Loading DNS records..."
                        : "No DNS records match the current filter."}
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-200 dark:divide-slate-800">
                      {filteredRecords.map((rec) => (
                        <div
                          key={rec.id}
                          className="flex flex-col justify-between gap-4 p-4 transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-900/40 sm:flex-row sm:items-start"
                        >
                          <div className="min-w-0 flex-1 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-semibold text-white dark:bg-[#6366F1]">
                                {rec.type}
                              </span>
                              <span className="font-mono text-xs font-semibold text-[#0F172A] dark:text-white">
                                {rec.name || "@"}
                              </span>
                              <span className="font-mono text-[11px] text-slate-400">
                                → {formatFqdn(rec.name)}
                              </span>
                              {typeof rec.mxPriority === "number" && (
                                <span className="font-mono text-[11px] text-[#6366F1]">
                                  Priority {rec.mxPriority}
                                </span>
                              )}
                              <span className="font-mono text-[11px] text-slate-400">
                                TTL {rec.ttl}s
                              </span>
                            </div>

                            <p className="break-all font-mono text-xs text-slate-700 dark:text-slate-300">
                              {rec.value}
                            </p>

                            {rec.comment && (
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                {rec.comment}
                              </p>
                            )}
                          </div>

                          <div className="flex shrink-0 items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => startEdit(rec)}
                              aria-label={`Edit ${rec.type} record`}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-[#6366F1] hover:text-[#6366F1] dark:border-slate-700 dark:text-slate-300"
                            >
                              <Pencil className="h-3 w-3" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              disabled={deletingId === rec.id}
                              onClick={() => handleDeleteRecord(rec)}
                              aria-label={`Delete ${rec.type} record`}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-red-600 transition-colors hover:border-red-300 hover:bg-red-50 disabled:opacity-50 dark:border-slate-700 dark:text-red-400 dark:hover:bg-red-500/15"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>
                                {deletingId === rec.id ? "..." : "Delete"}
                              </span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
