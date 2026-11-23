/** A runnable twin of the class the lesson shows, so a test can check what the animation claims. */
export const BUCKETS = 4;

export function hashOf(key: string): number {
  let hash = 0;
  for (const ch of key) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return hash;
}

export const bucketOf = (key: string): number => hashOf(key) % BUCKETS;

export class HashMap<V> {
  readonly buckets: [string, V][][] = Array.from({ length: BUCKETS }, () => []);

  set(key: string, value: V): void {
    const bucket = this.buckets[bucketOf(key)]!;
    const entry = bucket.find(([k]) => k === key);
    if (entry) entry[1] = value;
    else bucket.push([key, value]);
  }

  get(key: string): V | undefined {
    return this.buckets[bucketOf(key)]!.find(([k]) => k === key)?.[1];
  }
}
