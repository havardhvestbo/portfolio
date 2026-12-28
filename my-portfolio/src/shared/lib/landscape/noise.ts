/** Deterministic pseudo-random number in [0, 1) for a whole-number seed. */
export function hash(seed: number) {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return value - Math.floor(value);
}

export function noise(x: number, seed: number) {
  const cell = Math.floor(x);
  const t = x - cell;
  const eased = t * t * (3 - 2 * t);
  const from = hash(cell + seed * 101.3);
  const to = hash(cell + 1 + seed * 101.3);
  return from + (to - from) * eased;
}

/** Soft farmland, 0–1. */
export function rolling(x: number, seed: number) {
  return noise(x, seed) * 0.72 + noise(x * 2.7, seed + 1) * 0.28;
}

/** Folding the noise gives peaks instead of mounds, 0–1. */
export function peaks(x: number, seed: number) {
  const large = 1 - Math.abs(noise(x, seed) * 2 - 1);
  const small = 1 - Math.abs(noise(x * 2.6, seed + 7) * 2 - 1);
  return large * 0.74 + small * 0.26;
}
