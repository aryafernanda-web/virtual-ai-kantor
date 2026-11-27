// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { callN8n, N8nError } from "@/lib/n8n/adapter";
import { hub } from "@/lib/n8n/hub";
import { ROSTER } from "@/lib/n8n/roster";
import { checkBearer, rateLimit, resetRateLimits } from "@/lib/n8n/security";
import { POST as postEvent } from "@/app/api/events/route";
import { POST as postChat } from "@/app/api/agents/[agentId]/chat/route";
import { GET as getHistory } from "@/app/api/agents/[agentId]/history/route";

const env = { N8N_BASE_URL: "http://n8n.local:5678/", N8N_WEBHOOK_TOKEN: "tok" };
const jsonReq = (url: string, body: unknown, headers: Record<string, string> = {}) =>
  new Request(url, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body) });
const ctx = (agentId: string) => ({ params: Promise.resolve({ agentId }) });

beforeEach(() => { hub.reset(); resetRateLimits(); });
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe("roster", () => {
  it("has 12 unique employees with dedicated desks", () => {
    expect(ROSTER).toHaveLength(12);
    expect(new Set(ROSTER.map((a) => a.id)).size).toBe(12);
    expect(new Set(ROSTER.map((a) => a.desk)).size).toBe(12);
  });
});

describe("security", () => {
  it("checks bearer tokens", () => {
    const r = (h?: string) => new Request("http://x", { headers: h ? { authorization: h } : {} });
    expect(checkBearer(r("Bearer s3"), "s3")).toBe("ok");
    expect(checkBearer(r("Bearer nope"), "s3")).toBe("denied");
    expect(checkBearer(r(), "s3")).toBe("denied");
    expect(checkBearer(r("Bearer s3"), undefined)).toBe("unconfigured");
  });
  it("rate limits per window", () => {
    expect(rateLimit("k", 2, 1000, 0).ok).toBe(true);
    expect(rateLimit("k", 2, 1000, 1).ok).toBe(true);
    expect(rateLimit("k", 2, 1000, 2).ok).toBe(false);
    expect(rateLimit("k", 2, 1000, 1500).ok).toBe(true);
  });
});

describe("hub state machine", () => {
  it("maps workflow events to status and delegation", () => {
    hub.applyEvent({ type: "task.started", agentId: "sales-manager", delegatedTo: "lead-generation-specialist" });
    expect(hub.get("sales-manager")?.status).toBe("working");
    expect(hub.get("lead-generation-specialist")?.status).toBe("working");
    hub.applyEvent({ type: "task.succeeded", agentId: "sales-manager" });
    expect(hub.get("sales-manager")).toMatchObject({ status: "idle", completed: 1 });
    hub.applyEvent({ type: "task.failed", agentId: "sales-manager", message: "boom" });
    expect(hub.get("sales-manager")).toMatchObject({ status: "error", currentTask: "boom" });
    expect(hub.stats()).toMatchObject({ employees: 12, active: 1, completed: 1 });
  });
});

describe("callN8n", () => {
  it("posts to the webhook with bearer auth and returns the reply", async () => {
    const fetchImpl = vi.fn(async () => Response.json({ reply: "Siap." }));
    const out = await callN8n("chat", { message: "hi" }, { env, fetchImpl: fetchImpl as unknown as typeof fetch });
    expect(out.reply).toBe("Siap.");
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("http://n8n.local:5678/webhook/claw3d-chat");
    expect((init.headers as Record<string, string>).authorization).toBe("Bearer tok");
  });
  it("never fabricates a reply", async () => {
    const f = (r: Response) => ({ env, fetchImpl: (async () => r) as unknown as typeof fetch });
    await expect(callN8n("chat", {}, f(Response.json({})))).rejects.toMatchObject({ status: 502 });
    await expect(callN8n("chat", {}, f(new Response("x", { status: 500 })))).rejects.toBeInstanceOf(N8nError);
    await expect(callN8n("chat", {}, { env: {} })).rejects.toMatchObject({ status: 503 });
  });
});

describe("POST /api/events", () => {
  const evt = { type: "task.started", agentId: "copywriter", message: "Writing ad" };
  it("is disabled without a configured secret", async () => {
    expect((await postEvent(jsonReq("http://x/api/events", evt))).status).toBe(503);
  });
  it("rejects bad credentials and accepts valid ones", async () => {
    vi.stubEnv("N8N_EVENT_SECRET", "secret");
    expect((await postEvent(jsonReq("http://x/api/events", evt, { authorization: "Bearer wrong" }))).status).toBe(401);
    expect(hub.get("copywriter")?.status).toBe("idle");
    const ok = await postEvent(jsonReq("http://x/api/events", evt, { authorization: "Bearer secret" }));
    expect(ok.status).toBe(202);
    expect(hub.get("copywriter")).toMatchObject({ status: "working", currentTask: "Writing ad" });
  });
  it("validates payloads", async () => {
    vi.stubEnv("N8N_EVENT_SECRET", "secret");
    const h = { authorization: "Bearer secret" };
    expect((await postEvent(jsonReq("http://x/api/events", { type: "nope", agentId: "copywriter" }, h))).status).toBe(400);
    expect((await postEvent(jsonReq("http://x/api/events", { type: "task.failed", agentId: "ghost" }, h))).status).toBe(400);
  });
});

describe("POST /api/agents/:id/chat", () => {
  it("relays to n8n with agent context and stores both messages", async () => {
    vi.stubEnv("N8N_BASE_URL", "http://n8n.local:5678");
    const fetchMock = vi.fn(async () => Response.json({ reply: "Saya akan koordinasi dengan Research." }));
    vi.stubGlobal("fetch", fetchMock);
    const res = await postChat(jsonReq("http://x", { message: "Cari 20 calon pelanggan", conversationId: "c1" }), ctx("sales-manager"));
    expect(res.status).toBe(200);
    expect((await res.json()).reply).toContain("Research");
    const sent = JSON.parse((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body as string);
    expect(sent).toMatchObject({ agentId: "sales-manager", department: "sales", conversationId: "c1" });
    const hist = await (await getHistory(new Request("http://x?conversationId=c1"), ctx("sales-manager"))).json();
    expect(hist.history.map((h: { role: string }) => h.role)).toEqual(["user", "agent"]);
  });
  it("returns 404 / 400 / 503 without calling n8n", async () => {
    const fetchMock = vi.fn(); vi.stubGlobal("fetch", fetchMock);
    expect((await postChat(jsonReq("http://x", { message: "hi" }), ctx("ghost"))).status).toBe(404);
    expect((await postChat(jsonReq("http://x", {}), ctx("copywriter"))).status).toBe(400);
    expect((await postChat(jsonReq("http://x", { message: "hi" }), ctx("copywriter"))).status).toBe(503);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("POST /api/agents/:id/tasks", () => {
  it("queues a delegated task in n8n and rejects bad input", async () => {
    vi.stubEnv("N8N_BASE_URL", "http://n8n.local:5678");
    const fetchMock = vi.fn(async () => Response.json({ ok: true }));
    vi.stubGlobal("fetch", fetchMock);
    const { POST } = await import("@/app/api/agents/[agentId]/tasks/route");
    const ok = await POST(jsonReq("http://x", { title: "Riset kompetitor", delegatedFrom: "sales-manager" }), ctx("market-research-analyst"));
    expect(ok.status).toBe(202);
    expect(JSON.parse((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body as string))
      .toMatchObject({ agentId: "market-research-analyst", delegatedFrom: "sales-manager", title: "Riset kompetitor" });
    expect((await POST(jsonReq("http://x", {}), ctx("copywriter"))).status).toBe(400);
    expect((await POST(jsonReq("http://x", { title: "t", delegatedFrom: "ghost" }), ctx("copywriter"))).status).toBe(400);
  });
});
