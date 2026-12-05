import { describe, expect, it } from "vitest";
import { CLASS_MAP_CLASSES, CLASS_MAP_REGIONS, classMapArrow, classMapBoxes, classMapCapacity, classMapLayout } from "./class-map-layout";

/** For each region: the boxes a chip there must be inside, and the ones it must stay out of. */
const PLACE: Record<string, { inside: string[]; outside: string[] }> = {
  l: { inside: ["l"], outside: [] },
  nl: { inside: ["nl"], outside: ["l"] },
  p: { inside: ["p"], outside: ["nl"] },
  npconp: { inside: ["np", "conp"], outside: ["p"] },
  np: { inside: ["np"], outside: ["npc", "conp"] },
  npc: { inside: ["npc", "nphard"], outside: ["conp"] },
  conp: { inside: ["conp"], outside: ["np"] },
  pspace: { inside: ["pspace", "nphard"], outside: ["np"] },
  exptime: { inside: ["exptime", "nphard"], outside: ["pspace"] },
  expspace: { inside: ["expspace", "nphard"], outside: ["exptime"] },
  undecidable: { inside: ["nphard"], outside: ["expspace"] },
};

const boxes = Object.fromEntries(classMapBoxes().map((box) => [box.id, box]));

describe("class map layout", () => {
  it("draws every class once", () => {
    expect(classMapBoxes().map((box) => box.id).sort()).toEqual([...CLASS_MAP_CLASSES].sort());
  });

  it("puts every slot of a region where that region is on the map, with room for a 6-character chip", () => {
    for (const region of CLASS_MAP_REGIONS) {
      const problems = Array.from({ length: classMapCapacity(region) }, (_, i) => ({ id: `p${i}`, label: "xxxxxx", region }));
      for (const chip of classMapLayout(problems).chips) {
        const left = chip.x - chip.w / 2;
        const right = chip.x + chip.w / 2;
        for (const id of PLACE[region]!.inside) {
          const box = boxes[id]!;
          expect(left > box.x && right < box.x + box.w && chip.y > box.y && chip.y < box.y + box.h, `${region} inside ${id}`).toBe(true);
        }
        for (const id of PLACE[region]!.outside) {
          const box = boxes[id]!;
          const overlaps = right > box.x && left < box.x + box.w && chip.y + chip.h / 2 > box.y && chip.y - chip.h / 2 < box.y + box.h;
          expect(overlaps, `${region} outside ${id}`).toBe(false);
        }
      }
    }
  });

  it("keeps chips of one region apart", () => {
    for (const region of CLASS_MAP_REGIONS) {
      const problems = Array.from({ length: classMapCapacity(region) }, (_, i) => ({ id: `p${i}`, label: "xxxxxx", region }));
      const chips = classMapLayout(problems).chips;
      for (const a of chips) {
        for (const b of chips) {
          if (a === b) continue;
          const apart = Math.abs(a.x - b.x) >= (a.w + b.w) / 2 || Math.abs(a.y - b.y) >= (a.h + b.h) / 2;
          expect(apart, `${region}: ${a.id} and ${b.id}`).toBe(true);
        }
      }
    }
  });

  it("fills slots in order and refuses a full region", () => {
    const layout = classMapLayout([
      { id: "a", label: "A", region: "p" },
      { id: "b", label: "B", region: "npc" },
      { id: "c", label: "C", region: "p" },
    ]);
    expect(layout.chips[0]!.y).toBe(layout.chips[2]!.y);
    expect(layout.chips[2]!.x).toBeGreaterThan(layout.chips[0]!.x);
    expect(() => classMapLayout(Array.from({ length: 3 }, (_, i) => ({ id: `l${i}`, label: "L", region: "l" })))).toThrow(/room for 2/);
    expect(() => classMapLayout([{ id: "x", label: "X", region: "nowhere" }])).toThrow(/Unknown region/);
  });

  it("starts and ends arrows outside both chips", () => {
    const [a, b] = classMapLayout([
      { id: "a", label: "SAT", region: "npc" },
      { id: "b", label: "QBF", region: "pspace" },
    ]).chips;
    const arrow = classMapArrow(a!, b!);
    expect(Math.abs(arrow.x1 - a!.x) >= a!.w / 2 || Math.abs(arrow.y1 - a!.y) >= a!.h / 2).toBe(true);
    const tip = arrow.head.split(" ")[0]!.split(",").map(Number) as [number, number];
    expect(Math.abs(tip[0] - b!.x) >= b!.w / 2 || Math.abs(tip[1] - b!.y) >= b!.h / 2).toBe(true);
  });
});
