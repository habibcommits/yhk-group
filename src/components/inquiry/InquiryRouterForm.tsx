"use client";

import React, { useState } from "react";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { DIVISIONS, type SubdomainKey } from "@/config/domains";

interface InquiryRouterFormProps {
  defaultDivision?: SubdomainKey;
  defaultEntitySlug?: string;
}

interface InquiryResponse {
  ok: boolean;
  ticketId: string;
  routedTo: {
    divisionName: string;
    fqdn: string;
    entityName?: string;
  };
  message: string;
}

export function InquiryRouterForm({
  defaultDivision = "studio",
  defaultEntitySlug = "",
}: InquiryRouterFormProps) {
  const [division, setDivision] = useState<SubdomainKey>(defaultDivision);
  const [entitySlug, setEntitySlug] = useState<string>(defaultEntitySlug);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<InquiryResponse | null>(null);

  const selectedDivision =
    DIVISIONS.find((d) => d.key === division) ?? DIVISIONS[0];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          division,
          entitySlug: entitySlug || undefined,
          message: details,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit inquiry right now.");
      } else {
        setReceipt(data);
        setName("");
        setEmail("");
        setDetails("");
      }
    } catch {
      setError("Network error while sending your inquiry.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-md border border-slate-200 bg-white p-6 transition-colors duration-200 dark:border-slate-800 dark:bg-[#0F172A] sm:p-8">
      {receipt ? (
        <div className="space-y-3 border-l-2 border-[#6366F1] pl-5">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#6366F1]">
            <CheckCircle2 className="h-4 w-4" />
            <span>Inquiry received · {receipt.ticketId}</span>
          </div>
          <h4 className="font-display text-lg font-semibold text-[#0F172A] dark:text-white">
            Forwarded to {receipt.routedTo.divisionName}
          </h4>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {receipt.message}
          </p>
          <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
            {receipt.routedTo.fqdn}
            {receipt.routedTo.entityName
              ? ` · ${receipt.routedTo.entityName}`
              : ""}
          </p>
          <button
            type="button"
            onClick={() => setReceipt(null)}
            className="mt-2 inline-flex items-center rounded-md border border-slate-300 px-4 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-white dark:hover:bg-slate-800"
          >
            Send another message
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="inquiry-division"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Business Division
              </label>
              <select
                id="inquiry-division"
                value={division}
                onChange={(e) => {
                  setDivision(e.target.value as SubdomainKey);
                  setEntitySlug("");
                }}
                className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#6366F1] focus:outline-none focus:ring-1 focus:ring-[#6366F1] dark:border-slate-700 dark:bg-[#0B1120] dark:text-white"
              >
                {DIVISIONS.map((d) => (
                  <option key={d.key} value={d.key}>
                    {d.name} ({d.fqdn})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="inquiry-entity"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Focus Area (Optional)
              </label>
              <select
                id="inquiry-entity"
                value={entitySlug}
                onChange={(e) => setEntitySlug(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#6366F1] focus:outline-none focus:ring-1 focus:ring-[#6366F1] dark:border-slate-700 dark:bg-[#0B1120] dark:text-white"
              >
                <option value="">General {selectedDivision.name} Inquiry</option>
                {selectedDivision.entities.map((ent) => (
                  <option key={ent.slug} value={ent.slug}>
                    {ent.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="inquiry-name"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Full Name
              </label>
              <input
                id="inquiry-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Morgan"
                className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#6366F1] focus:outline-none focus:ring-1 focus:ring-[#6366F1] dark:border-slate-700 dark:bg-[#0B1120] dark:text-white dark:placeholder:text-slate-500"
              />
            </div>

            <div>
              <label
                htmlFor="inquiry-email"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Work Email
              </label>
              <input
                id="inquiry-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@company.com"
                className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#6366F1] focus:outline-none focus:ring-1 focus:ring-[#6366F1] dark:border-slate-700 dark:bg-[#0B1120] dark:text-white dark:placeholder:text-slate-500"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="inquiry-details"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Project or Partnership Details
            </label>
            <textarea
              id="inquiry-details"
              required
              rows={4}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder={`Share your goals, timeline, or partnership brief for ${selectedDivision.name}...`}
              className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#6366F1] focus:outline-none focus:ring-1 focus:ring-[#6366F1] dark:border-slate-700 dark:bg-[#0B1120] dark:text-white dark:placeholder:text-slate-500"
            />
          </div>

          {error && (
            <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-300">
              {error}
            </p>
          )}

          <div className="flex flex-col items-start justify-between gap-3 pt-1 sm:flex-row sm:items-center">
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              Directing to {selectedDivision.fqdn}
            </span>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-md bg-[#0F172A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#6366F1] disabled:opacity-60 dark:bg-white dark:text-[#0F172A] dark:hover:bg-[#6366F1] dark:hover:text-white"
            >
              <span>{submitting ? "Sending..." : "Submit inquiry"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
