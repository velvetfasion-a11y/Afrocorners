import { describe, expect, it } from "vitest";
import { leadsToCsv, parseLead } from "../lib/leads";

describe("leads", () => {
  it("kräver mobil eller e-post", () => {
    const result = parseLead({ source: "vip-club", store: "fittja" });
    expect(result).toEqual({ error: "Ange mobilnummer eller e-post." });
  });

  it("godkänner VIP med bara mobilnummer", () => {
    const result = parseLead({ source: "vip-club", phone: "070-123 45 67", store: "marsta", name: "Amina" });
    expect("lead" in result && result.lead.phone).toBe("070-123 45 67");
    expect("lead" in result && result.lead.store).toBe("marsta");
    expect("lead" in result && result.lead.source).toBe("vip-club");
  });

  it("kräver varunamn för produktförfrågan", () => {
    const result = parseLead({ source: "product-request", email: "kund@example.com", note: "" });
    expect(result).toEqual({ error: "Skriv vilken vara du saknar." });
  });

  it("exporterar CSV med citattecken", () => {
    const csv = leadsToCsv([{
      id: "1",
      name: "Amina",
      phone: "0701234567",
      email: "",
      store: "bada",
      source: "vip-club",
      note: 'Säger "hej"',
      status: "new",
      createdAt: "2026-12-26T06:00:00.000Z",
    }]);
    expect(csv).toContain('"Säger ""hej"""');
    expect(csv.split("\n")).toHaveLength(2);
  });
});
