import { createRecorder, diagramFrame, type DiagramFrame, type Timeline } from "@cs/visualization";
import { lineOf } from "@cs/data-structures-shared";
import { SOURCE } from "./source";

const at = (needle: string, nth = 1) => lineOf(SOURCE, needle, nth);

export const LINES = {
  buckets: at("private buckets"),
  hash: [at("let hash = 0"), at("for (const ch of key)"), at("return hash %")],
  pick: at("const bucket = this.buckets[this.indexOf(key)]", 1),
  push: at("else bucket.push"),
  scan: at("bucket.find(([k]) => k === key);"),
  getPick: at("const bucket = this.buckets[this.indexOf(key)]", 2),
  getScan: at("?.[1]"),
} as const;

/**
 * A hash map with four buckets, as a diagram: the map on the left, a column of buckets, and each bucket's
 * entries chained to its right. The hashes were worked out with the lesson's own function (see the test):
 * "cat" lands in bucket 2, "dog" and "eve" both land in bucket 0.
 */
export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "map", label: "HashMap", kind: "client", x: 10, y: 50, members: ["set(k, v)", "get(k)"] },
      { id: "b0", label: "[0]", kind: "class", x: 38, y: 12 },
      { id: "b1", label: "[1]", kind: "class", x: 38, y: 37 },
      { id: "b2", label: "[2]", kind: "class", x: 38, y: 63 },
      { id: "b3", label: "[3]", kind: "class", x: 38, y: 88 },
      { id: "dog", label: "dog", kind: "object", x: 66, y: 12, members: ["= 7"] },
      { id: "eve", label: "eve", kind: "object", x: 90, y: 12, members: ["= 9"] },
      { id: "cat", label: "cat", kind: "object", x: 66, y: 63, members: ["= 3"] },
    ],
    [
      { id: "map-b0", from: "map", to: "b0", kind: "uses" },
      { id: "map-b1", from: "map", to: "b1", kind: "uses" },
      { id: "map-b2", from: "map", to: "b2", kind: "uses" },
      { id: "map-b3", from: "map", to: "b3", kind: "uses" },
      { id: "b0-dog", from: "b0", to: "dog", kind: "uses" },
      { id: "dog-eve", from: "dog", to: "eve", kind: "uses" },
      { id: "b2-cat", from: "b2", to: "cat", kind: "uses" },
    ],
  );
  frame.hidden = ["dog", "eve", "cat"];

  rec.step(
    frame,
    "A hash map stores key-value pairs in a row of buckets, here four. To find where a key lives it does not search: it computes the bucket from the key itself.",
    LINES.buckets,
  );

  frame.marks = { map: "focus", "map-b2": "focus", b2: "focus" };
  frame.message = { edge: "map-b2", label: 'hash("cat") % 4 = 2' };
  rec.step(frame, 'set("cat", 3). The key is turned into a number (its hash) and divided by the number of buckets. The remainder, 2, is the bucket for "cat".', LINES.hash);

  frame.hidden = ["dog", "eve"];
  frame.message = undefined;
  frame.marks = { b2: "focus", cat: "change", "b2-cat": "change" };
  rec.step(frame, 'The entry is dropped into bucket 2. The other buckets were never looked at.', LINES.push);

  frame.hidden = ["eve"];
  frame.marks = { map: "focus", "map-b0": "focus", b0: "focus", dog: "change", "b0-dog": "change", cat: "settled", b2: "settled", "b2-cat": "settled" };
  frame.message = { edge: "map-b0", label: 'hash("dog") % 4 = 0' };
  rec.step(frame, 'set("dog", 7) hashes to bucket 0, which is empty, so "dog" goes straight in.', LINES.push);

  frame.hidden = ["eve"];
  frame.message = { edge: "map-b0", label: 'hash("eve") % 4 = 0' };
  frame.marks = { map: "focus", "map-b0": "focus", b0: "focus", dog: "accent", "b0-dog": "accent" };
  rec.step(frame, 'set("eve", 9) also hashes to bucket 0, but "dog" is already there. Two different keys in one bucket is called a collision.', LINES.pick);

  frame.hidden = [];
  frame.message = undefined;
  frame.marks = { b0: "focus", dog: "settled", "b0-dog": "settled", eve: "change", "dog-eve": "change" };
  rec.step(frame, 'The bucket keeps both: "eve" is chained after "dog". find() first checks that no entry already has this key, then push() adds it. Collisions are normal and cheap to handle.', [LINES.scan, LINES.push]);

  frame.marks = { map: "focus", "map-b0": "focus", b0: "focus" };
  frame.message = { edge: "map-b0", label: 'hash("eve") % 4 = 0' };
  rec.step(frame, 'get("eve") computes the same bucket, 0, in one step. It does not matter that the map holds other keys: they are in other buckets, or later in this one.', LINES.getPick);

  frame.message = undefined;
  frame.marks = { b0: "focus", dog: "focus", "b0-dog": "focus", eve: "accent", "dog-eve": "dim" };
  rec.step(frame, 'The bucket is searched from the front. The first entry is "dog", not "eve", so move on.', LINES.getScan);

  frame.message = { edge: "map-b0", label: "9", reverse: true };
  frame.marks = { b0: "settled", dog: "settled", "b0-dog": "settled", "dog-eve": "settled", eve: "change" };
  rec.step(frame, 'The second entry is "eve". Its value, 9, is returned.', LINES.getScan);

  frame.message = undefined;
  frame.marks = { map: "settled", b0: "dim", b1: "dim", b3: "dim", dog: "dim", eve: "dim", "b0-dog": "dim", "dog-eve": "dim", "map-b0": "dim", "map-b1": "dim", "map-b3": "dim", b2: "focus", "map-b2": "focus", cat: "change", "b2-cat": "focus" };
  rec.step(frame, 'get("cat") is the lucky case: bucket 2 holds one entry, so it is found at once. A lookup only ever searches one short bucket, however many keys the map holds. Keep the buckets short and it stays O(1) on average.', [LINES.getPick, LINES.getScan]);

  return rec.done();
}
