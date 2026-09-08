// Counter-based random streams: player choices never consume the industry's random stream.
export function hash(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
export function random(seed: string, key: string): number {
  let t = hash(`${seed}:${key}`) + 0x6d2b79f5;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export function ordered<T>(seed: string, list: readonly T[]): T[] {
  return list
    .map((v, i) => ({ v, n: random(seed, `shuffle:${i}`) }))
    .sort((a, b) => a.n - b.n)
    .map((x) => x.v);
}
export function dailySeed(date = new Date()): string {
  // UTC is the shared industry clock, independent of the device's time zone.
  return `daily-${date.toISOString().slice(0, 10)}`;
}
