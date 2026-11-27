import { NextResponse } from "next/server";
import { hub } from "@/lib/n8n/hub";
import { findAgent } from "@/lib/n8n/roster";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: Promise<{ agentId: string }> }) {
  const { agentId } = await params;
  const s = findAgent(agentId) && hub.get(agentId);
  if (!s) return NextResponse.json({ error: "Unknown agent." }, { status: 404 });
  const q = new URL(req.url).searchParams;
  const kind = q.get("kind"), conv = q.get("conversationId");
  const limit = Math.min(Number(q.get("limit")) || 50, 200);
  const items = s.history.filter((h) => (!kind || h.kind === kind) && (!conv || h.conversationId === conv));
  return NextResponse.json({ agentId, history: items.slice(-limit) });
}
