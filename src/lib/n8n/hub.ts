import { EventEmitter } from "node:events";
import { findAgent, ROSTER } from "./roster";

export type AgentStatus = "idle" | "working" | "error";
export const EVENT_TYPES = ["task.started", "task.running", "task.succeeded", "task.failed"] as const;
export const ACTIVITIES = ["reading", "thinking", "talking", "presenting", "coffee"] as const;
export type Activity = (typeof ACTIVITIES)[number];
export type Pose = Activity | "celebrating";
export const CELEBRATE_MS = 6000;
export type HubEvent = {
  id: string; ts: number; type: (typeof EVENT_TYPES)[number] | "chat.started" | "chat.finished"; agentId: string;
  activity?: Activity;
  taskId?: string; workflowId?: string; executionId?: string; message?: string;
  delegatedTo?: string; delegatedFrom?: string;
};
export type HistoryEntry = {
  id: string; ts: number; agentId: string; kind: "chat" | "event";
  role?: "user" | "agent"; text: string; type?: HubEvent["type"]; taskId?: string; conversationId?: string;
};
type AgentState = {
  status: AgentStatus; currentTask: string | null; completed: number; history: HistoryEntry[];
  activity: Activity | null; celebrateUntil: number; chatBusy: number;
};

class Hub {
  readonly bus = new EventEmitter();
  private state = new Map<string, AgentState>();
  constructor() { this.bus.setMaxListeners(100); this.reset(); }
  reset() {
    this.state.clear();
    for (const a of ROSTER) this.state.set(a.id, { status: "idle", currentTask: null, completed: 0, history: [], activity: null, celebrateUntil: 0, chatBusy: 0 });
  }
  get(id: string) { return this.state.get(id); }
  addHistory(agentId: string, h: Omit<HistoryEntry, "id" | "ts" | "agentId">) {
    const s = this.state.get(agentId); if (!s) return;
    s.history.push({ ...h, id: crypto.randomUUID(), ts: Date.now(), agentId });
    if (s.history.length > 200) s.history.shift();
  }
  private signal(agentId: string, type: "chat.started" | "chat.finished") {
    this.bus.emit("event", { id: crypto.randomUUID(), ts: Date.now(), type, agentId } satisfies HubEvent);
  }
  /** An employee is waiting on n8n for a chat reply (shown as "thinking"). */
  beginChat(agentId: string) {
    const s = this.state.get(agentId); if (!s) return;
    s.chatBusy += 1; this.signal(agentId, "chat.started");
  }
  endChat(agentId: string) {
    const s = this.state.get(agentId); if (!s) return;
    s.chatBusy = Math.max(0, s.chatBusy - 1); this.signal(agentId, "chat.finished");
  }
  /** Body-language hint derived only from real backend signals. */
  pose(agentId: string, now = Date.now()): { pose: Pose | null; endsInMs: number | null } {
    const s = this.state.get(agentId);
    if (!s) return { pose: null, endsInMs: null };
    if (now < s.celebrateUntil) return { pose: "celebrating", endsInMs: s.celebrateUntil - now };
    if (s.status === "working" && s.activity) return { pose: s.activity, endsInMs: null };
    if (s.chatBusy > 0 && s.status !== "error") return { pose: "thinking", endsInMs: null };
    return { pose: null, endsInMs: null };
  }
  applyEvent(input: Omit<HubEvent, "id" | "ts" | "type"> & { type: (typeof EVENT_TYPES)[number] }): HubEvent | null {
    const s = this.state.get(input.agentId); if (!s) return null;
    const evt: HubEvent = { ...input, id: crypto.randomUUID(), ts: Date.now() };
    if (evt.type === "task.started" || evt.type === "task.running") {
      s.status = "working"; s.currentTask = evt.message ?? evt.taskId ?? s.currentTask ?? "Working";
      s.activity = evt.activity ?? (evt.type === "task.started" ? null : s.activity);
      s.celebrateUntil = 0;
    } else if (evt.type === "task.succeeded") {
      s.status = "idle"; s.currentTask = null; s.completed += 1; s.activity = null;
      s.celebrateUntil = evt.ts + CELEBRATE_MS;
    } else { s.status = "error"; s.currentTask = evt.message ?? "Workflow failed"; s.activity = null; s.celebrateUntil = 0; }
    this.addHistory(evt.agentId, { kind: "event", text: evt.message ?? evt.type, type: evt.type, taskId: evt.taskId });
    this.bus.emit("event", evt);
    if (evt.type === "task.started" && evt.delegatedTo && findAgent(evt.delegatedTo)) {
      this.applyEvent({ ...input, agentId: evt.delegatedTo, delegatedTo: undefined, delegatedFrom: evt.agentId });
    }
    return evt;
  }
  stats() {
    let active = 0, completed = 0;
    for (const s of this.state.values()) { if (s.status === "working") active++; completed += s.completed; }
    return { employees: ROSTER.length, active, completed };
  }
}
const g = globalThis as unknown as { __claw3dHub?: Hub };
export const hub = (g.__claw3dHub ??= new Hub());
