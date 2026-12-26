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
  const field = tone === "dark" ? "shop-field bg-white" : "shop-field";
  const muted = tone === "dark" ? "text-[#F7F1E6]/75" : "text-[#6A5648]";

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
      if (source === "vip-club") localStorage.setItem("afrocorner-vip-dismissed", "1");
      setDone(true);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Kunde inte spara.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return <p className={`rounded-[18px] px-4 py-4 text-sm font-medium ${tone === "dark" ? "bg-white/10 text-[#F2B84B]" : "bg-[#0E3B2C] text-[#F2B84B]"}`}>{success}</p>;
  }

  return (
    <form className="grid gap-3" onSubmit={submit}>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={`text-sm font-medium ${tone === "dark" ? "text-white" : ""}`}>
          WhatsApp / mobil
          <input className={`${field} mt-1`} inputMode="tel" value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" />
        </label>
        <label className={`text-sm font-medium ${tone === "dark" ? "text-white" : ""}`}>
          E-post
          <input className={`${field} mt-1`} type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" />
        </label>
      </div>
      <p className={`text-xs ${muted}`}>Minst ett av mobilnummer eller e-post behövs.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={`text-sm font-medium ${tone === "dark" ? "text-white" : ""}`}>
          Namn <span className="font-normal opacity-70">(valfritt)</span>
          <input className={`${field} mt-1`} value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" />
        </label>
        <label className={`text-sm font-medium ${tone === "dark" ? "text-white" : ""}`}>
          Favoritbutik
          <select className={`${field} mt-1`} value={store} onChange={(event) => setStore(event.target.value as LeadStore)}>
            <option value="fittja">Fittja</option>
            <option value="marsta">Märsta</option>
            <option value="bada">Båda</option>
          </select>
        </label>
      </div>
      {(noteLabel || noteRequired) && (
        <label className={`text-sm font-medium ${tone === "dark" ? "text-white" : ""}`}>
          {noteLabel ?? "Vilken vara saknar du?"}
          <input className={`${field} mt-1`} value={note} onChange={(event) => setNote(event.target.value)} required={noteRequired} />
        </label>
      )}
      {error && <p className="text-sm text-[#C44927]">{error}</p>}
      <button type="submit" disabled={busy} className="inline-flex h-12 items-center justify-center rounded-full bg-[#E5A93B] px-6 text-sm font-semibold text-[#18120E] disabled:opacity-50">
        {busy ? "Skickar…" : submitLabel}
      </button>
    </form>
  );
}
