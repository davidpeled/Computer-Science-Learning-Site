/**
 * Pure layout for the stack (pancakes) and queue (people in a line) renderers.
 * Single source of truth, like diagram geometry and the bucket layout:
 *
 *  - the site's StackView and QueueView import it, and
 *  - the visualizer kit build transpiles it and inlines it into every generated page
 *    (scripts/build-visualizer-kit.mjs), so both place items identically.
 *
 * Keep it dependency-free: no imports, and only `export function` / `export interface` /
 * `export const` declarations (the build strips the `export` keywords). Every private name
 * is prefixed (STACK_, QUEUE_) because the kit inlines all geometry files into one scope.
 *
 * Positions are the top-left corner of an item, in percent of the stage's width (x) and
 * height (y). Item sizes are in the same units, so a renderer can size an element with
 * `width: W%; height: H%` and move it with `translate(x / W * 100%, y / H * 100%)`.
 */

export interface LinearPlace {
  x: number;
  y: number;
  /** Stacking order: a higher pancake rests on top of the one below it. Always 0 in the queue, where nobody overlaps. */
  z: number;
}

export interface LinearBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

/* ─────────────────────────────── Stack ─────────────────────────────── */

export const STACK_STAGE_RATIO = "100 / 56";
export const PANCAKE_W = 26;
export const PANCAKE_H = 15;
/** The "top" tag sits just right of the stack. It is a box of this size, moved like a pancake. */
export const STACK_TAG_W = 8;
const STACK_CENTERS = [15, 50, 85];
const STACK_BASE_Y = 84; // bottom edge of the lowest pancake
const STACK_PITCH = 11.5; // distance between pancakes: less than PANCAKE_H, so they overlap like a real stack
const STACK_SIDE_PITCH = 7;
const STACK_PLATE_Y = 79;
const STACK_PLATE_H = 9;
const STACK_CAPTION_Y = 89;

export interface StackLayout {
  places: Record<string, LinearPlace>;
  /** One plate under each of: waiting pile, stack, popped pile. */
  plates: LinearBox[];
  /** Where each column's caption goes (centered on the box). */
  captions: LinearBox[];
  /** The "top" tag, or null while the stack is empty. */
  top: LinearPlace | null;
}

function stackPile(ids: string[], column: number, pitch: number, places: Record<string, LinearPlace>): void {
  const room = STACK_BASE_Y - PANCAKE_H - 4;
  const step = Math.min(pitch, room / Math.max(ids.length - 1, 1));
  ids.forEach(function (id, slot) {
    places[id] = {
      x: STACK_CENTERS[column]! - PANCAKE_W / 2,
      y: STACK_BASE_Y - PANCAKE_H - slot * step,
      z: slot,
    };
  });
}

/**
 * Item ids per place. `items` is bottom first, so the last one is the top.
 * The waiting pile is shown with its next-to-push pancake on top, and the popped pile with the latest on top.
 */
export function stackLayout(waiting: string[], items: string[], done: string[]): StackLayout {
  const places: Record<string, LinearPlace> = {};
  stackPile(waiting.slice().reverse(), 0, STACK_SIDE_PITCH, places);
  stackPile(items, 1, STACK_PITCH, places);
  stackPile(done, 2, STACK_SIDE_PITCH, places);

  const plates: LinearBox[] = [];
  const captions: LinearBox[] = [];
  STACK_CENTERS.forEach(function (center) {
    plates.push({ x: center - PANCAKE_W / 2 - 3, y: STACK_PLATE_Y, w: PANCAKE_W + 6, h: STACK_PLATE_H });
    captions.push({ x: center - PANCAKE_W / 2 - 3, y: STACK_CAPTION_Y, w: PANCAKE_W + 6, h: 10 });
  });

  const topId = items[items.length - 1];
  const top = topId === undefined ? null : { x: STACK_CENTERS[1]! + PANCAKE_W / 2 + 1, y: places[topId]!.y, z: 0 };
  return { places: places, plates: plates, captions: captions, top: top };
}

/* ─────────────────────────────── Queue ─────────────────────────────── */

export const QUEUE_STAGE_RATIO = "100 / 46";
export const PERSON_W = 11;
export const PERSON_H = 48;
const QUEUE_FRONT_X = 20;
const QUEUE_PITCH = 12.5;
const QUEUE_FLOOR_Y = 74;
const QUEUE_TAG_Y = 78;
export const QUEUE_TAG_H = 16;

export interface QueueLayout {
  places: Record<string, LinearPlace>;
  /** The counter at the front of the line. */
  counter: LinearBox;
  /** Where the floor line is, in percent of the stage's height. */
  floorY: number;
  /** Tags under the first and the last person, or null while the line is empty. */
  front: LinearPlace | null;
  back: LinearPlace | null;
}

/**
 * Item ids per place. `items` is front first. People still waiting stand outside the stage on the right,
 * and people already served have walked out through the counter on the left, so both are clipped by the stage.
 */
export function queueLayout(waiting: string[], items: string[], done: string[]): QueueLayout {
  const places: Record<string, LinearPlace> = {};
  const y = QUEUE_FLOOR_Y - PERSON_H;
  const step = Math.min(QUEUE_PITCH, (100 - 2 - QUEUE_FRONT_X - PERSON_W) / Math.max(items.length - 1, 1));

  items.forEach(function (id, slot) {
    places[id] = { x: QUEUE_FRONT_X + slot * step, y: y, z: 0 };
  });
  waiting.forEach(function (id, slot) {
    places[id] = { x: 102 + slot * QUEUE_PITCH, y: y, z: 0 };
  });
  done.forEach(function (id) {
    places[id] = { x: -PERSON_W - 4, y: y, z: 0 };
  });

  const first = items[0];
  const last = items[items.length - 1];
  return {
    places: places,
    counter: { x: 1, y: QUEUE_FLOOR_Y - 28, w: 16, h: 28 },
    floorY: QUEUE_FLOOR_Y,
    front: first === undefined ? null : { x: places[first]!.x, y: QUEUE_TAG_Y, z: 0 },
    back: last === undefined ? null : { x: places[last]!.x, y: QUEUE_TAG_Y, z: 0 },
  };
}
