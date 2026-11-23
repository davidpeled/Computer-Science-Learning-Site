/** The code shown beside the visualization. `record()` in timeline.ts points into it (see timeline.test.ts). */
export const SOURCE = `class HashMap<V> {
  private buckets: [string, V][][] = [[], [], [], []];

  private indexOf(key: string): number {
    let hash = 0;
    for (const ch of key) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
    return hash % this.buckets.length;
  }

  set(key: string, value: V): void {
    const bucket = this.buckets[this.indexOf(key)];
    const entry = bucket.find(([k]) => k === key);
    if (entry) entry[1] = value;
    else bucket.push([key, value]);
  }

  get(key: string): V | undefined {
    const bucket = this.buckets[this.indexOf(key)];
    return bucket.find(([k]) => k === key)?.[1];
  }
}`;
