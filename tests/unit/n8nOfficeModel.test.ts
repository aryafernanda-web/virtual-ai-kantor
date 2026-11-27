import { describe, expect, it } from "vitest";
import { materializeDefaults } from "@/features/retro-office/core/furnitureDefaults";
import { toWorld } from "@/features/retro-office/core/geometry";
import { deskAssignments, focusTarget, type ApiAgent } from "@/features/n8n-office/model";
import { ROSTER } from "@/lib/n8n/roster";

const agents: ApiAgent[] = ROSTER.map((r) => ({ ...r, status: "idle", currentTask: null, completedTasks: 0 }));
const hqDeskUids = materializeDefaults("hq").filter((i) => i.type === "desk_cubicle").map((i) => i._uid);

describe("desk assignments", () => {
  it("gives each of the 12 employees a different desk of the hq layout", () => {
    const map = deskAssignments(agents);
    expect(Object.keys(map).sort()).toEqual([...hqDeskUids].sort());
    expect(new Set(Object.values(map)).size).toBe(12);
  });
  it("seats the executive team on the first desks", () => {
    const map = deskAssignments(agents);
    expect(map[hqDeskUids[0]]).toBe("general-manager");
    expect(map[hqDeskUids[1]]).toBe("secretary");
  });
});

describe("camera focus targets", () => {
  it("looks at the whole office for 'all' and when nothing matches", () => {
    expect(focusTarget(agents, { department: "all" })).toEqual(toWorld(900, 360));
    expect(focusTarget([], { agentId: "x" })).toEqual(toWorld(900, 360));
  });
  it("looks at an employee's own desk", () => {
    const gm = focusTarget(agents, { agentId: "general-manager" });
    const desk0 = materializeDefaults("hq").find((i) => i.id === "desk_0")!;
    expect(gm).toEqual(toWorld(desk0.x + 50, desk0.y + 28));
  });
  it("looks between the desks of a department", () => {
    const [x1, , z1] = focusTarget(agents, { agentId: "copywriter" });
    const [x2, , z2] = focusTarget(agents, { agentId: "graphic-designer" });
    const [cx, , cz] = focusTarget(agents, { department: "creative" });
    expect(cx).toBeCloseTo((x1 + x2) / 2); expect(cz).toBeCloseTo((z1 + z2) / 2);
  });
});
