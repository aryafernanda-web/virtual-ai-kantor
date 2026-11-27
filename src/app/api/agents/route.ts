import { NextResponse } from "next/server";
import { hub } from "@/lib/n8n/hub";
import { ROSTER } from "@/lib/n8n/roster";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const agents = ROSTER.map((a) => {
    const s = hub.get(a.id)!;
    const { pose, endsInMs } = hub.pose(a.id);
    return { ...a, status: s.status, currentTask: s.currentTask, completedTasks: s.completed, pose, poseEndsInMs: endsInMs };
  });
  return NextResponse.json({ agents, stats: hub.stats() });
}
