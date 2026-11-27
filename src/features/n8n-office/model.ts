import { materializeDefaults } from "@/features/retro-office/core/furnitureDefaults";
import { toWorld } from "@/features/retro-office/core/geometry";
import type { AgentPose, OfficeAgent } from "@/features/retro-office/core/types";
import { createDefaultAgentAvatarProfile, type AgentAvatarHairStyle } from "@/lib/avatars/profile";

export type Department = "executive" | "marketing" | "sales" | "research" | "creative" | "customer-relations";
export type AgentStatus = "idle" | "working" | "error";
export type ApiAgent = {
  id: string; name: string; title: string; department: Department; hair: AgentAvatarHairStyle;
  personality: string; responsibilities: string[];
  status: AgentStatus; currentTask: string | null; completedTasks: number;
  pose?: AgentPose | null; poseEndsInMs?: number | null;
  desk?: number;
};
export type Stats = { employees: number; active: number; completed: number };
export type HistoryItem = {
  id: string; ts: number; kind: "chat" | "event"; role?: "user" | "agent"; text: string; conversationId?: string;
};

export const DEPARTMENTS: { id: Department; label: string; short: string; color: string }[] = [
  { id: "executive", label: "Executive Office", short: "Executive", color: "#c9a24b" },
  { id: "marketing", label: "Marketing Department", short: "Marketing", color: "#e07a5f" },
  { id: "sales", label: "Sales Department", short: "Sales", color: "#3d8bd9" },
  { id: "research", label: "Research Department", short: "Research", color: "#5aa58b" },
  { id: "creative", label: "Creative Department", short: "Creative", color: "#a06cd5" },
  { id: "customer-relations", label: "Customer Relations Department", short: "Customers", color: "#d9739b" },
];
export const POSE_LABEL: Record<AgentPose, string> = {
  celebrating: "Celebrating", reading: "Reading documents", thinking: "Thinking",
  talking: "Talking", presenting: "Presenting", coffee: "Coffee break",
};
const colorOf = (d: Department) => DEPARTMENTS.find((x) => x.id === d)?.color ?? "#888888";

/** Maps an n8n-backed employee onto the 3D scene's agent shape. Status comes straight from backend events. */
export const toOfficeAgent = (a: ApiAgent): OfficeAgent => {
  const base = createDefaultAgentAvatarProfile(a.id);
  return {
    id: a.id, name: a.name, subtitle: a.title, status: a.status,
    color: colorOf(a.department), item: "globe", pose: a.pose ?? null,
    avatarProfile: { ...base, hair: { ...base.hair, style: a.hair } },
  };
};

export const HQ_LAYOUT = "hq" as const;
const HQ_DESKS = materializeDefaults(HQ_LAYOUT).filter((i) => i.type === "desk_cubicle");

/** Which agent sits at which desk of the "hq" layout (deskUid -> agentId). */
export const deskAssignments = (agents: ApiAgent[]): Record<string, string> =>
  Object.fromEntries(
    agents.flatMap((a) => (a.desk !== undefined && HQ_DESKS[a.desk] ? [[HQ_DESKS[a.desk]._uid, a.id]] : [])),
  );

const deskWorld = (desk: number): [number, number, number] | null => {
  const d = HQ_DESKS[desk];
  return d ? toWorld(d.x + 50, d.y + 28) : null;
};
/** World point the camera should look at: an employee's desk, a department's desks, or the whole office. */
export const focusTarget = (agents: ApiAgent[], what: { agentId: string } | { department: Department | "all" }): [number, number, number] => {
  const desks = ("agentId" in what
    ? agents.filter((a) => a.id === what.agentId)
    : agents.filter((a) => what.department === "all" || a.department === what.department)
  ).flatMap((a) => (a.desk !== undefined && deskWorld(a.desk) ? [deskWorld(a.desk)!] : []));
  if (desks.length === 0 || ("department" in what && what.department === "all")) return toWorld(900, 360);
  return [
    desks.reduce((n, d) => n + d[0], 0) / desks.length, 0,
    desks.reduce((n, d) => n + d[2], 0) / desks.length,
  ];
};
