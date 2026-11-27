import { NextResponse } from "next/server";
import { ACTIVITIES, EVENT_TYPES, hub } from "@/lib/n8n/hub";
import { fail, guard, readJson, str } from "@/lib/n8n/http";
import { findAgent } from "@/lib/n8n/roster";
import { checkBearer } from "@/lib/n8n/security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Inbound events from n8n. Requires `Authorization: Bearer $N8N_EVENT_SECRET`. */
export async function POST(req: Request) {
  const auth = checkBearer(req, process.env.N8N_EVENT_SECRET);
  if (auth === "unconfigured") return fail(503, "N8N_EVENT_SECRET is not configured; events are disabled.");
  if (auth === "denied") return fail(401, "Invalid credentials.");
  const blocked = await guard(req, "events", 600);
  if (blocked) return blocked;
  const b = await readJson(req);
  const type = EVENT_TYPES.find((t) => t === b?.type);
  const agentId = str(b?.agentId, 100);
  if (!type || !agentId) return fail(400, "`type` and `agentId` are required.");
  if (!findAgent(agentId)) return fail(400, "Unknown agent.");
  const activity = ACTIVITIES.find((a) => a === b?.activity);
  if (b?.activity !== undefined && !activity) return fail(400, `Invalid \`activity\`. Use one of: ${ACTIVITIES.join(", ")}.`);
  const delegatedTo = str(b?.delegatedTo, 100) ?? undefined;
  if (delegatedTo && !findAgent(delegatedTo)) return fail(400, "Unknown `delegatedTo` agent.");
  const evt = hub.applyEvent({
    type, agentId, delegatedTo, activity, message: str(b?.message, 500) ?? undefined,
    taskId: str(b?.taskId, 100) ?? undefined, workflowId: str(b?.workflowId, 100) ?? undefined,
    executionId: str(b?.executionId, 100) ?? undefined,
  });
  return NextResponse.json({ ok: true, eventId: evt?.id }, { status: 202 });
}
