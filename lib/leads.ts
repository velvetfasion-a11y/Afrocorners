export type LeadSource = "vip-club" | "product-request";
export type LeadStore = "fittja" | "marsta" | "bada";
export type LeadStatus = "new";

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  store: LeadStore;
  source: LeadSource;
  note: string;
  status: LeadStatus;
  createdAt: string;
}

export interface LeadInput {
  name?: unknown;
  phone?: unknown;
  email?: unknown;
  store?: unknown;
  source?: unknown;
  note?: unknown;
}

const STORES: LeadStore[] = ["fittja", "marsta", "bada"];
const SOURCES: LeadSource[] = ["vip-club", "product-request"];

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function phoneOk(phone: string): boolean {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15;
}

function emailOk(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 120;
}

export function parseLead(input: LeadInput): { lead: Omit<Lead, "id" | "createdAt" | "status"> } | { error: string } {
  const name = text(input.name, 80);
  const phone = text(input.phone, 32);
  const email = text(input.email, 120).toLowerCase();
  const note = text(input.note, 400);
  const store = STORES.includes(input.store as LeadStore) ? (input.store as LeadStore) : "bada";
  const source = SOURCES.includes(input.source as LeadSource) ? (input.source as LeadSource) : null;

  if (!source) return { error: "Ogiltig källa." };
  if (!phone && !email) return { error: "Ange mobilnummer eller e-post." };
  if (phone && !phoneOk(phone)) return { error: "Kontrollera mobilnumret." };
  if (email && !emailOk(email)) return { error: "Kontrollera e-postadressen." };
  if (source === "product-request" && note.length < 2) return { error: "Skriv vilken vara du saknar." };

  return { lead: { name, phone, email, store, source, note } };
}

export function leadsToCsv(leads: Lead[]): string {
  const header = ["createdAt", "name", "phone", "email", "store", "source", "note", "status"];
  const escape = (value: string) => `"${value.replace(/"/g, '""')}"`;
  const rows = leads.map((lead) => header.map((key) => escape(String(lead[key as keyof Lead] ?? ""))).join(","));
  return [header.join(","), ...rows].join("\n");
}
