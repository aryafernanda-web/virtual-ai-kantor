import { NextResponse } from "next/server";
import { hub } from "@/lib/n8n/hub";
import { fail, guard, readJson, str } from "@/lib/n8n/http";
import { callN8n, N8nError } from "@/lib/n8n/adapter";
import { findAgent } from "@/lib/n8n/roster";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request, { params }: { params: Promise<{ agentId: string }> }) {
  const { agentId } = await params;
  const blocked = await guard(req, "tasks", 30, agentId);
  if (blocked) return blocked;
  const body = await readJson(req);
  const title = str(body?.title, 300);
  if (!title) return fail(400, "`title` is required (max 300 characters).");
  const from = str(body?.delegatedFrom, 100);
  if (from && !findAgent(from)) return fail(400, "Unknown `delegatedFrom` agent.");
  const taskId = crypto.randomUUID();
  const agent = findAgent(agentId)!;
  try {
    await callN8n("tasks", {
      agentId, department: agent.department, taskId, title,
      instructions: str(body?.instructions, 4000) ?? undefined, delegatedFrom: from ?? undefined,
    });
    hub.addHistory(agentId, { kind: "event", text: `Task queued: ${title}`, taskId });
    return NextResponse.json({ agentId, taskId, accepted: true }, { status: 202 });
  } catch (error) {
    if (error instanceof N8nError) return fail(error.status, error.message);
    return fail(500, "Unexpected error.");
  }
}
