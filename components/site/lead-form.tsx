"use client";

import { useState } from "react";
import type { LeadSource, LeadStore } from "@/lib/leads";

export function LeadForm({
  source,
  noteLabel,
  noteRequired = false,
  submitLabel,
  success,
  defaultNote = "",
  tone = "light",
}: {
  source: LeadSource;
  noteLabel?: string;
  noteRequired?: boolean;
  submitLabel: string;
  success: string;
  defaultNote?: string;
  tone?: "light" | "dark";
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [store, setStore] = useState<LeadStore>("bada");
  const [note, setNote] = useState(defaultNote);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const field = tone === "dark" ? "shop-field-dark" : "shop-field";
  const label = tone === "dark" ? "text-white" : "text-[#111111]";
  const muted = tone === "dark" ? "text-white/70" : "text-[#666666]";

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, email, store, source, note }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Kunde inte spara.");
      setDone(true);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Kunde inte spara.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return <p className={`border px-4 py-4 text-[13px] ${tone === "dark" ? "border-white/40 text-white" : "border-[#111111] text-[#111111]"}`}>{success}</p>;
  }

  return (
    <form className="grid gap-3" onSubmit={submit}>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={`text-[11px] uppercase tracking-[0.12em] ${label}`}>
          WhatsApp / mobil
          <input className={`${field} mt-1`} inputMode="tel" value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" />
        </label>
        <label className={`text-[11px] uppercase tracking-[0.12em] ${label}`}>
          E-post
          <input className={`${field} mt-1`} type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" />
        </label>
      </div>
      <p className={`text-[12px] ${muted}`}>Minst ett av mobilnummer eller e-post behövs.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={`text-[11px] uppercase tracking-[0.12em] ${label}`}>
          Namn <span className="normal-case tracking-normal opacity-70">(valfritt)</span>
          <input className={`${field} mt-1`} value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" />
        </label>
        <label className={`text-[11px] uppercase tracking-[0.12em] ${label}`}>
          Favoritbutik
          <select className={`${field} mt-1`} value={store} onChange={(event) => setStore(event.target.value as LeadStore)}>
            <option value="fittja">Fittja</option>
            <option value="marsta">Märsta</option>
            <option value="bada">Båda</option>
          </select>
        </label>
      </div>
      {(noteLabel || noteRequired) && (
        <label className={`text-[11px] uppercase tracking-[0.12em] ${label}`}>
          {noteLabel ?? "Vilken vara saknar du?"}
          <input className={`${field} mt-1`} value={note} onChange={(event) => setNote(event.target.value)} required={noteRequired} />
        </label>
      )}
      {error && <p className={`text-[13px] ${tone === "dark" ? "text-white" : "text-[#111111]"}`}>{error}</p>}
      <button
        type="submit"
        disabled={busy}
        className={`inline-flex h-10 items-center justify-center px-6 text-[11px] font-medium uppercase tracking-[0.16em] disabled:opacity-50 md:h-12 ${tone === "dark" ? "bg-white text-[#111111]" : "bg-[#111111] text-white"}`}
      >
        {busy ? "Skickar…" : submitLabel}
      </button>
    </form>
  );
}
