/**
 * agentsAvatarConfig.ts
 *
 * Configuration for Ready Player Me (RPM) avatars per agent role.
 * To use a custom avatar:
 *   1. Download a .glb from https://readyplayer.me (or any other source)
 *   2. Place it in /public/models/  (e.g. /public/models/agent-ceo.glb)
 *   3. Set glbUrl below to "/models/agent-ceo.glb"
 *      OR use a full RPM URL: "https://models.readyplayer.me/<id>.glb"
 *   4. Download Mixamo animation .fbx files, convert to .glb, place in /public/models/anims/
 *      and set idleAnimUrl / walkAnimUrl / typingAnimUrl / talkingAnimUrl
 *
 * When glbUrl is empty string (""), the procedural geometry fallback is used.
 */

export type AgentRole =
  | "ceo"
  | "marketing"
  | "sales"
  | "content"
  | "research"
  | "strategy"
  | "reception"
  | "it"
  | "hr"
  | "finance"
  | "legal"
  | "support"
  | "default";

export interface AgentAvatarConfig {
  role: AgentRole;
  /** RPM avatar URL or local path under /public/models/.
   *  Set to "" to use the procedural geometry fallback. */
  glbUrl: string;
  /** Override scale relative to AGENT_SCALE (1.0 = use AGENT_SCALE). */
  scale?: number;
  /** Animation .glb files for each state (optional). */
  idleAnimUrl?: string;
  walkAnimUrl?: string;
  typingAnimUrl?: string;
  talkingAnimUrl?: string;
}

/**
 * Map agent role → avatar config.
 * Customize glbUrl and animation URLs for each role.
 *
 * Quick start: Use the Demo Backend to test.
 * Agents will fall back to procedural geometry if glbUrl is empty.
 */
export const AGENT_AVATAR_CONFIGS: Record<AgentRole, AgentAvatarConfig> = {
  ceo: {
    role: "ceo",
    glbUrl: "", // e.g. "/models/agent-ceo.glb" or "https://models.readyplayer.me/YOUR_ID.glb"
    scale: 1.0,
    idleAnimUrl: "",
    walkAnimUrl: "",
    typingAnimUrl: "",
    talkingAnimUrl: "",
  },
  marketing: {
    role: "marketing",
    glbUrl: "",
    scale: 1.0,
  },
  sales: {
    role: "sales",
    glbUrl: "",
    scale: 1.0,
  },
  content: {
    role: "content",
    glbUrl: "",
    scale: 1.0,
  },
  research: {
    role: "research",
    glbUrl: "",
    scale: 1.0,
  },
  strategy: {
    role: "strategy",
    glbUrl: "",
    scale: 1.0,
  },
  reception: {
    role: "reception",
    glbUrl: "",
    scale: 1.0,
  },
  it: {
    role: "it",
    glbUrl: "",
    scale: 1.0,
  },
  hr: {
    role: "hr",
    glbUrl: "",
    scale: 1.0,
  },
  finance: {
    role: "finance",
    glbUrl: "",
    scale: 1.0,
  },
  legal: {
    role: "legal",
    glbUrl: "",
    scale: 1.0,
  },
  support: {
    role: "support",
    glbUrl: "",
    scale: 1.0,
  },
  default: {
    role: "default",
    glbUrl: "",
    scale: 1.0,
  },
};

/**
 * Map an agent job title / role string to an AgentRole key.
 * This handles fuzzy matching from agent backend data.
 */
export function resolveAgentRole(jobTitle: string | undefined | null): AgentRole {
  if (!jobTitle) return "default";
  const lower = jobTitle.toLowerCase();
  if (lower.includes("ceo") || lower.includes("chief executive")) return "ceo";
  if (lower.includes("market")) return "marketing";
  if (lower.includes("sales")) return "sales";
  if (lower.includes("content") || lower.includes("creat")) return "content";
  if (lower.includes("research")) return "research";
  if (lower.includes("strateg") || lower.includes("business dev")) return "strategy";
  if (lower.includes("recept") || lower.includes("front desk")) return "reception";
  if (lower.includes("it") || lower.includes("tech") || lower.includes("server")) return "it";
  if (lower.includes("hr") || lower.includes("human resource")) return "hr";
  if (lower.includes("financ") || lower.includes("account")) return "finance";
  if (lower.includes("legal") || lower.includes("law")) return "legal";
  if (lower.includes("support") || lower.includes("customer")) return "support";
  return "default";
}
