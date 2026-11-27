import { describe, expect, it } from "vitest";
import { materializeDefaults } from "@/features/retro-office/core/furnitureDefaults";
import { getItemBounds } from "@/features/retro-office/core/geometry";
import { astar, buildNavGrid, getDeskLocations } from "@/features/retro-office/core/navigation";
import type { FurnitureItem } from "@/features/retro-office/core/types";

const hq = materializeDefaults("hq");
const base = materializeDefaults("office");
const extra = hq.slice(base.length);
const overlaps = (a: FurnitureItem, b: FurnitureItem) => {
  const x = getItemBounds(a), y = getItemBounds(b);
  return x.x < y.x + y.w && x.x + x.w > y.x && x.y < y.y + y.h && x.y + x.h > y.y;
};
const desks = (items: FurnitureItem[]) => items.filter((i) => i.type === "desk_cubicle");

describe("hq layout preset", () => {
  it("leaves the standard office and lobby untouched", () => {
    expect(desks(base)).toHaveLength(8);
    expect(hq.slice(0, base.length).map((i) => [i.type, i.x, i.y])).toEqual(base.map((i) => [i.type, i.x, i.y]));
  });
  it("has 12 workstations, desk_0 … desk_11, each with a chair and a computer", () => {
    expect(desks(hq).map((d) => d.id)).toEqual(Array.from({ length: 12 }, (_, i) => `desk_${i}`));
    for (const d of extra.filter((i) => i.type === "desk_cubicle")) {
      expect(extra.some((i) => i.type === "chair" && Math.abs(i.x - d.x - 20) < 1 && i.y < d.y)).toBe(true);
      expect(extra.some((i) => i.type === "computer" && Math.abs(i.x - d.x - 20) < 1)).toBe(true);
    }
  });
  it("places new workstations on free floor, clear of every existing item", () => {
    const clashes = extra.flatMap((n) => base.filter((o) => overlaps(n, o)).map((o) => `${n.type}@${n.x},${n.y} x ${o.type}@${o.x},${o.y}`));
    expect(clashes).toEqual([]);
    const newDesks = extra.filter((i) => i.type === "desk_cubicle");
    for (const a of newDesks) for (const b of newDesks) if (a !== b) expect(overlaps(a, b)).toBe(false);
  });
  it("lets agents walk to every one of the 12 seats", () => {
    const grid = buildNavGrid(hq);
    const seats = getDeskLocations(hq);
    expect(seats).toHaveLength(12);
    for (const seat of seats) expect(astar(450, 420, seat.x, seat.y, grid).length).toBeGreaterThan(0);
  });
});
