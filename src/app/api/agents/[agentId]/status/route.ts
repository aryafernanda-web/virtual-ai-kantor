import { NextResponse } from "next/server";
import { hub } from "@/lib/n8n/hub";
import { findAgent } from "@/lib/n8n/roster";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_r: Request, { params }: { params: Promise<{ agentId: string }> }) {
  const { agentId } = await params;
  const s = findAgent(agentId) && hub.get(agentId);
  if (!s) return NextResponse.json({ error: "Unknown agent." }, { status: 404 });
  return NextResponse.json({ agentId, status: s.status, currentTask: s.currentTask, completedTasks: s.completed });
}
