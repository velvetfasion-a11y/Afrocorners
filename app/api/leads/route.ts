import { parseLead } from "@/lib/leads";
import { saveLead } from "@/lib/server/db";
import { json } from "@/lib/server/guard";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return json({ error: "Ogiltig förfrågan." }, 400);
  const parsed = parseLead(body as Record<string, unknown>);
  if ("error" in parsed) return json({ error: parsed.error }, 400);
  const lead = await saveLead(parsed.lead);
  return json({ ok: true, id: lead.id });
}
