/**
 * Pure layout for the bucket renderer. Single source of truth, like diagram geometry:
 *
 *  - the site's BucketView imports it, and
 *  - the visualizer kit build transpiles it and inlines it into every generated page
 *    (scripts/build-visualizer-kit.mjs), so both place items identically.
 *
 * Keep it dependency-free: no imports, and only `export function` / `export interface` /
 * `export const` declarations (the build strips the `export` keywords).
 *
 * The stage is BUCKET_STAGE_WIDTH by BUCKET_STAGE_HEIGHT units. Positions are the top-left
 * corner of a chip, in percent of the stage's width (x) and height (y).
 */

export const BUCKET_STAGE_RATIO = "100 / 72";
export const BUCKET_CHIP_W = 8;
export const BUCKET_CHIP_H = 11.5;
const INPUT_Y = 1;
const BOX_Y = 24;
const BOX_H = 55;
const OUTPUT_Y = 86;
const SLOT_PITCH = 13;

export interface BucketBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface BucketPlace {
  x: number;
  y: number;
}

export interface BucketLayout {
  /** Where each item id sits. */
  places: Record<string, BucketPlace>;
  /** One box per bucket. */
  boxes: BucketBox[];
}

/** Item ids per place: still waiting, inside each bucket (bottom to top), already placed. */
export function bucketLayout(input: string[], buckets: string[][], output: string[], total: number): BucketLayout {
  const places: Record<string, BucketPlace> = {};
  const boxes: BucketBox[] = [];
  const rowPitch = 100 / Math.max(total, 1);

  input.forEach(function (id, index) {
    places[id] = { x: index * rowPitch + (rowPitch - BUCKET_CHIP_W) / 2, y: INPUT_Y };
  });
  // The output row fills left to right, the way the sorted list will read.
  output.forEach(function (id, index) {
    places[id] = { x: index * rowPitch + (rowPitch - BUCKET_CHIP_W) / 2, y: OUTPUT_Y };
  });

  const count = Math.max(buckets.length, 1);
  const boxPitch = 100 / count;
  buckets.forEach(function (ids, bucket) {
    const box = { x: bucket * boxPitch + 1, y: BOX_Y, w: boxPitch - 2, h: BOX_H };
    boxes.push(box);
    // A pile: the first arrival rests on the bottom, later ones stack on it.
    const pitch = Math.min(SLOT_PITCH, (BOX_H - 4) / Math.max(ids.length, 1));
    ids.forEach(function (id, slot) {
      places[id] = {
        x: box.x + (box.w - BUCKET_CHIP_W) / 2,
        y: BOX_Y + BOX_H - 2 - BUCKET_CHIP_H - slot * pitch,
      };
    });
  });

  return { places: places, boxes: boxes };
}
