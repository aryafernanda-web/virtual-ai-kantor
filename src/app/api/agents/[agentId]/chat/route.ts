import { NextResponse } from "next/server";
import { hub } from "@/lib/n8n/hub";
import { fail, guard, readJson, str } from "@/lib/n8n/http";
import { callN8n, N8nError } from "@/lib/n8n/adapter";
import { findAgent } from "@/lib/n8n/roster";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request, { params }: { params: Promise<{ agentId: string }> }) {
  const { agentId } = await params;
  const blocked = await guard(req, "chat", 30, agentId);
  if (blocked) return blocked;
  const body = await readJson(req);
  const message = str(body?.message, 4000);
  if (!message) return fail(400, "`message` is required (max 4000 characters).");
  const conversationId = str(body?.conversationId, 100) ?? crypto.randomUUID();
  const agent = findAgent(agentId)!;
  hub.addHistory(agentId, { kind: "chat", role: "user", text: message, conversationId });
  hub.beginChat(agentId);
  try {
    const { reply } = await callN8n("chat", {
      agentId, department: agent.department, title: agent.title, conversationId, message,
    });
    hub.addHistory(agentId, { kind: "chat", role: "agent", text: reply!, conversationId });
    return NextResponse.json({ agentId, conversationId, reply });
  } catch (error) {
    if (error instanceof N8nError) return fail(error.status, error.message);
    return fail(500, "Unexpected error.");
  } finally {
    hub.endChat(agentId);
  }
}
