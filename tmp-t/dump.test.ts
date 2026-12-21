import { it } from "vitest";
import { recordBackpatch, recordGen } from "../libs/fields/compilation/lessons/three-address-code/src/timeline";
it("dump", () => {
  for (const s of [...recordGen(), ...recordBackpatch()]) console.log(`[${s.frame.action?.text ?? ""}] ${s.caption}`);
});
