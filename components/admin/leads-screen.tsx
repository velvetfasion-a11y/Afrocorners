"use client";

import { useEffect, useState } from "react";
import { api } from "@/components/admin/api";
import { Loading } from "@/components/admin/bits";
import { formatWhen, toE164 } from "@/lib/format";
import { leadsToCsv, type Lead } from "@/lib/leads";

const STORE_LABEL = { fittja: "Fittja", marsta: "Märsta", bada: "Båda" } as const;
const SOURCE_LABEL = { "vip-club": "VIP", "product-request": "Saknad vara" } as const;

export function LeadsScreen() {
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ leads: Lead[] }>("/api/admin/leads")
      .then((data) => setLeads(data.leads))
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Kunde inte hämta leads."));
  }, []);

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (!leads) return <Loading label="Hämtar leads…" />;

  function download() {
    const blob = new Blob([leadsToCsv(leads ?? [])], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "afrocorner-leads.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl">Leads & VIP</h1>
          <p className="mt-1 text-sm text-muted">{leads.length} sparade kontakter från butiken.</p>
        </div>
        <button type="button" className="gold-btn h-12 rounded-full px-5 text-sm font-medium" onClick={download} disabled={leads.length === 0}>
          Exportera CSV
        </button>
      </div>
      <ul className="mt-5 space-y-3">
        {leads.length === 0 && <li className="rounded-3xl bg-paper p-4 text-sm text-muted">Inga leads ännu.</li>}
        {leads.map((lead) => (
          <li key={lead.id} className="rounded-3xl bg-paper p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <p className="font-medium">{lead.name || "Namn saknas"}</p>
              <p className="text-xs text-muted">{formatWhen(lead.createdAt)}</p>
            </div>
            <p className="mt-1 text-sm">{SOURCE_LABEL[lead.source]} · {STORE_LABEL[lead.store]}</p>
            {lead.phone && (
              <p className="mt-2 text-sm">
                <a className="underline" href={`https://wa.me/${toE164(lead.phone)}`} target="_blank" rel="noreferrer">{lead.phone}</a>
              </p>
            )}
            {lead.email && <p className="text-sm"><a className="underline" href={`mailto:${lead.email}`}>{lead.email}</a></p>}
            {lead.note && <p className="mt-2 text-sm text-muted">{lead.note}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
