import { listLeads } from "@/lib/server/db";
import { isUser, json, requireAdmin } from "@/lib/server/guard";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const admin = await requireAdmin(req);
  if (!isUser(admin)) return admin;
  return json({ leads: await listLeads() });
}
