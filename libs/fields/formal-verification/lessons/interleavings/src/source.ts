/** Code beside the players. The `*_LINES` in timeline.ts point into it. */
export const UNSAFE_SOURCE = `async function countVisit() {
  const seen = await db.get("visits");
  await db.set("visits", seen + 1);
}

// Two requests arrive at the same time.
await Promise.all([countVisit(), countVisit()]);`;

export const LOCKED_SOURCE = `async function countVisit() {
  await lock.acquire();
  const seen = await db.get("visits");
  await db.set("visits", seen + 1);
  lock.release();
}`;
