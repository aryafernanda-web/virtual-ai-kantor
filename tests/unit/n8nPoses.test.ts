// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { toOfficeAgent, type ApiAgent } from "@/features/n8n-office/model";
import type { AgentPose } from "@/features/retro-office/core/types";
import { armPose, typingArm } from "@/features/retro-office/objects/poses";
import { GET as listAgents } from "@/app/api/agents/route";
import { POST as postChat } from "@/app/api/agents/[agentId]/chat/route";
import { POST as postEvent } from "@/app/api/events/route";
import { CELEBRATE_MS, hub } from "@/lib/n8n/hub";
import { resetRateLimits } from "@/lib/n8n/security";

const post = (body: unknown, headers: Record<string, string> = {}) =>
  new Request("http://x", { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body) });
const auth = { authorization: "Bearer secret" };

beforeEach(() => { hub.reset(); resetRateLimits(); vi.stubEnv("N8N_EVENT_SECRET", "secret"); });
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe("hub pose (derived only from real backend signals)", () => {
  it("follows workflow activity, celebrates on success, then expires", () => {
    expect(hub.pose("copywriter").pose).toBeNull();
    hub.applyEvent({ type: "task.started", agentId: "copywriter", activity: "reading" });
    expect(hub.pose("copywriter").pose).toBe("reading");
    hub.applyEvent({ type: "task.running", agentId: "copywriter" }); // no hint: keep current activity
    expect(hub.pose("copywriter").pose).toBe("reading");
    hub.applyEvent({ type: "task.succeeded", agentId: "copywriter" });
    const p = hub.pose("copywriter");
    expect(p.pose).toBe("celebrating");
    expect(p.endsInMs).toBeGreaterThan(CELEBRATE_MS - 500);
    expect(hub.pose("copywriter", Date.now() + CELEBRATE_MS + 50).pose).toBeNull();
  });
  it("clears the activity on a new task or a failure, and never celebrates a failure", () => {
    hub.applyEvent({ type: "task.started", agentId: "copywriter", activity: "talking" });
    hub.applyEvent({ type: "task.started", agentId: "copywriter" });
    expect(hub.pose("copywriter").pose).toBeNull();
    hub.applyEvent({ type: "task.running", agentId: "copywriter", activity: "coffee" });
    hub.applyEvent({ type: "task.failed", agentId: "copywriter" });
    expect(hub.pose("copywriter").pose).toBeNull();
  });
  it("shows thinking only while a chat is waiting on n8n", () => {
    hub.beginChat("secretary");
    expect(hub.pose("secretary").pose).toBe("thinking");
    hub.endChat("secretary");
    expect(hub.pose("secretary").pose).toBeNull();
  });
});

describe("API", () => {
  it("validates `activity` and exposes pose in the roster", async () => {
    expect((await postEvent(post({ type: "task.started", agentId: "copywriter", activity: "dancing" }, auth))).status).toBe(400);
    expect((await postEvent(post({ type: "task.started", agentId: "copywriter", activity: "presenting" }, auth))).status).toBe(202);
    const { agents } = await (await listAgents()).json();
    expect(agents.find((a: { id: string }) => a.id === "copywriter")).toMatchObject({ status: "working", pose: "presenting" });
    expect(agents.find((a: { id: string }) => a.id === "secretary")).toMatchObject({ pose: null });
  });
  it("marks the agent as thinking while chat is in flight, then clears it (even on failure)", async () => {
    vi.stubEnv("N8N_BASE_URL", "http://n8n.local");
    let release: () => void = () => {};
    vi.stubGlobal("fetch", vi.fn(() => new Promise<Response>((resolve) => { release = () => resolve(new Response("x", { status: 500 })); })));
    const pending = postChat(post({ message: "hola" }), { params: Promise.resolve({ agentId: "secretary" }) });
    await new Promise((r) => setTimeout(r, 0));
    expect(hub.pose("secretary").pose).toBe("thinking");
    release();
    expect((await pending).status).toBe(502);
    expect(hub.pose("secretary").pose).toBeNull();
  });
});

describe("arm poses", () => {
  const poses: AgentPose[] = ["celebrating", "reading", "thinking", "talking", "presenting", "coffee"];
  it("returns finite rotations for every pose and side", () => {
    for (const p of poses) for (const side of ["left", "right"] as const) {
      const a = armPose(p, side, 1.3);
      expect([a.x, a.y, a.z].every(Number.isFinite)).toBe(true);
    }
  });
  it("raises both arms when celebrating, mirrored outward", () => {
    const l = armPose("celebrating", "left", 0), r = armPose("celebrating", "right", 0);
    expect(l.x).toBeLessThan(-2.3); expect(r.x).toBeLessThan(-2.3);
    expect(l.z).toBeLessThan(0); expect(r.z).toBeGreaterThan(0);
  });
  it("holds a document in front of the body with both hands inward", () => {
    const l = armPose("reading", "left", 0), r = armPose("reading", "right", 0);
    expect(l.x).toBeLessThan(-0.7); expect(l.z).toBeGreaterThan(0); expect(r.z).toBeLessThan(0);
  });
  it("types with hands forward of the body, alternating", () => {
    const xs = [0, 0.1, 0.2, 0.3].map((t) => [typingArm("left", t).x, typingArm("right", t).x]);
    for (const [l, r] of xs) { expect(l).toBeLessThan(0); expect(r).toBeLessThan(0); }
    expect(xs.some(([l, r]) => Math.abs(l - r) > 0.05)).toBe(true);
  });
});

describe("scene mapping", () => {
  it("passes backend pose and hair style to the 3D agent", () => {
    const a: ApiAgent = { id: "copywriter", name: "Laras", title: "AI Copywriter", department: "creative", hair: "long", personality: "", responsibilities: [], status: "working", currentTask: null, completedTasks: 0, pose: "reading" };
    expect(toOfficeAgent(a)).toMatchObject({ status: "working", pose: "reading", avatarProfile: { hair: { style: "long" } } });
    expect(toOfficeAgent({ ...a, pose: undefined }).pose).toBeNull();
  });
});
