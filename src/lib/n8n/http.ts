import { NextResponse } from "next/server";
import { findAgent } from "./roster";
import { clientKey, rateLimit } from "./security";

export const fail = (status: number, error: string, headers?: Record<string, string>) =>
  NextResponse.json({ error }, { status, headers });

export async function guard(req: Request, scope: string, limit: number, agentId?: string) {
  const rl = rateLimit(clientKey(req, scope), limit);
  if (!rl.ok) return fail(429, "Too many requests.", { "retry-after": String(rl.retryAfter) });
  if (agentId !== undefined && !findAgent(agentId)) return fail(404, "Unknown agent.");
  return null;
}
export const readJson = async (req: Request) => {
  const o: unknown = await req.json().catch(() => null);
  return o && typeof o === "object" && !Array.isArray(o) ? (o as Record<string, unknown>) : null;
};
export const str = (v: unknown, max: number) => (typeof v === "string" && v.trim() && v.length <= max ? v.trim() : null);
