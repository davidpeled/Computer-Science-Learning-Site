import { it } from "vitest";
import { GRAMMAR, recordSets } from "../libs/fields/compilation/lessons/first-and-follow/src/timeline";
it("dump", () => {
  for (const w of ["first", "follow"] as const) for (const s of recordSets(GRAMMAR, w)) console.log(`[${s.frame.action?.text ?? ""}] ${s.caption}`);
});
