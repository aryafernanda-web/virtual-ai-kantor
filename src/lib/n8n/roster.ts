export type Department =
  | "executive" | "marketing" | "sales" | "research" | "creative" | "customer-relations";

export type RosterEntry = {
  id: string; name: string; title: string; department: Department; desk: number;
  hair: "short" | "parted" | "spiky" | "bun" | "long" | "ponytail" | "curly" | "buzz";
  personality: string; responsibilities: string[];
};

const e = (
  id: string, title: string, department: Department, hair: RosterEntry["hair"],
  personality: string, responsibilities: string[],
): Omit<RosterEntry, "desk" | "name"> => ({ id, title, department, hair, personality, responsibilities });

const RAW = [
  e("general-manager", "AI General Manager", "executive", "short", "Decisive, big-picture", ["Set priorities", "Delegate across departments", "Review results"]),
  e("secretary", "AI Secretary", "executive", "bun", "Organised, discreet", ["Schedule meetings", "Route requests", "Summarise updates"]),
  e("marketing-manager", "AI Marketing Manager", "marketing", "ponytail", "Energetic, data-minded", ["Plan campaigns", "Coordinate content and social"]),
  e("sales-manager", "AI Sales Manager", "sales", "parted", "Persuasive, goal-driven", ["Own the pipeline", "Coordinate lead generation"]),
  e("market-research-analyst", "AI Market Research Analyst", "research", "curly", "Curious, rigorous", ["Research markets and competitors", "Report findings"]),
  e("lead-generation-specialist", "AI Lead Generation Specialist", "sales", "spiky", "Persistent, resourceful", ["Find and qualify prospects"]),
  e("copywriter", "AI Copywriter", "creative", "long", "Witty, concise", ["Write ads, emails and web copy"]),
  e("graphic-designer", "AI Graphic Designer", "creative", "buzz", "Visual, detail-oriented", ["Create visual assets and briefs"]),
  e("social-media-manager", "AI Social Media Manager", "marketing", "ponytail", "Trend-aware, friendly", ["Schedule posts", "Monitor engagement"]),
  e("content-strategist", "AI Content Strategist", "marketing", "short", "Analytical, editorial", ["Plan the content calendar"]),
  e("customer-relationship-manager", "AI Customer Relationship Manager", "customer-relations", "parted", "Warm, patient", ["Follow up with customers", "Track satisfaction"]),
  e("business-analyst", "AI Business Analyst", "research", "bun", "Precise, structured", ["Analyse performance data", "Build reports"]),
];
const NAMES = ["Alex","Sari","Maya","Rudi","Nadia","Dimas","Laras","Bima","Citra","Raka","Wulan","Arya"];
// Desk numbers match desk_0 … desk_11 of the "hq" layout. Departments sit together:
// row 1 management, row 2 marketing + creative, then sales support, then research.
const DESK: Record<string, number> = {
  "general-manager": 0, "secretary": 1, "marketing-manager": 2, "sales-manager": 3,
  "social-media-manager": 4, "content-strategist": 5, "copywriter": 6, "graphic-designer": 7,
  "customer-relationship-manager": 8, "lead-generation-specialist": 9,
  "market-research-analyst": 10, "business-analyst": 11,
};
export const ROSTER: RosterEntry[] = RAW.map((r, i) => ({ ...r, name: NAMES[i], desk: DESK[r.id] }));
export const findAgent = (id: string) => ROSTER.find((a) => a.id === id);
