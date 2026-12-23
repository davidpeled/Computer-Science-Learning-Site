import type { AutomatonShape } from "@cs/visualization";
import { petersonLock, plainLock } from "./mutex";
import { drawSystem } from "./system-picture";
import { explore } from "./transition-system";

/**
 * The two real locks as pictures. A state's label is where A is, then where B is: I idle, W waiting, C inside the
 * critical section. More than one lesson draws them, so they live here.
 */
export const PLAIN_LOCK_PICTURE: AutomatonShape = drawSystem(
  explore(plainLock).edges,
  "ii",
  {
    ii: { label: "II", x: 12, y: 50 },
    wi: { label: "WI", x: 34, y: 26 },
    iw: { label: "IW", x: 34, y: 74 },
    ci: { label: "CI", x: 58, y: 14 },
    ic: { label: "IC", x: 58, y: 86 },
    ww: { label: "WW", x: 56, y: 50 },
    wc: { label: "WC", x: 86, y: 32 },
    cw: { label: "CW", x: 86, y: 68 },
  },
  { "ci>ii": { bend: -20 }, "ic>ii": { bend: 20 } },
);

export const PETERSON_PICTURE: AutomatonShape = drawSystem(explore(petersonLock).edges, "iia", {
  iia: { label: "II", x: 42, y: 48, badge: "right" },
  iib: { label: "II", x: 66, y: 52, badge: "right" },
  wib: { label: "WI", x: 30, y: 16, badge: "left" },
  iwa: { label: "IW", x: 78, y: 84, badge: "right" },
  cib: { label: "CI", x: 65, y: 28, badge: "above" },
  ica: { label: "IC", x: 43, y: 72, badge: "below" },
  wwa: { label: "WW", x: 78, y: 14, badge: "right" },
  wwb: { label: "WW", x: 30, y: 86, badge: "left" },
  cwa: { label: "CW", x: 91, y: 50, badge: "above" },
  wcb: { label: "WC", x: 14, y: 50, badge: "above" },
});

/** Whose turn it is, under each state of Peterson's lock. */
export const petersonBadges = (): Record<string, string> => Object.fromEntries(PETERSON_PICTURE.states.map(({ id }) => [id, `turn ${id.at(-1)!.toUpperCase()}`]));
