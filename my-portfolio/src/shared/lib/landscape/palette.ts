export type Rgb = readonly [number, number, number];

function rgb(hex: string): Rgb {
  const value = parseInt(hex.slice(1), 16);
  return [value >> 16, (value >> 8) & 255, value & 255];
}

const DAY = {
  skyTop: rgb("#1c68ab"),
  skyMid: rgb("#66b1dc"),
  skyLow: rgb("#bfe0e8"),
  horizon: rgb("#f8e8cb"),
  cloud: rgb("#ffffff"),
  far: rgb("#8db9cf"),
  farther: rgb("#b0d0dd"),
  sea: rgb("#3f8ab3"),
  seaLow: rgb("#6fb0c9"),
  glint: rgb("#fff4d6"),
  coast: rgb("#a9c06b"),
  coastAlt: rgb("#d0c878"),
  coastLow: rgb("#7fa862"),
  near: rgb("#4c8f6c"),
  nearLow: rgb("#2f6d5a"),
  ground: rgb("#12343b"),
  ballast: rgb("#3a5a5f"),
  steel: rgb("#b9cdd0"),
  mast: rgb("#274b52"),
  turbine: rgb("#dcebf1"),
  white: rgb("#f6faf8"),
  stone: rgb("#a7b5b0"),
  roof: rgb("#3c4a50"),
  barn: rgb("#b23a24"),
  tree: rgb("#2f6b4f"),
  train: rgb("#d63a22"),
  trainDeep: rgb("#a12614"),
  glass: rgb("#123038"),
  lamp: rgb("#ffd879"),
};

export type PaletteKey = keyof typeof DAY;
export type Palette = Record<PaletteKey, Rgb>;

const DUSK: Palette = {
  ...DAY,
  skyTop: rgb("#26407f"),
  skyMid: rgb("#5a5799"),
  skyLow: rgb("#f0a58c"),
  horizon: rgb("#ffd592"),
  cloud: rgb("#7d6fa8"),
  far: rgb("#7f82ab"),
  farther: rgb("#b18fae"),
  sea: rgb("#5d6ea3"),
  seaLow: rgb("#c492a0"),
  glint: rgb("#ffe6b8"),
  coast: rgb("#75895f"),
  coastAlt: rgb("#97935f"),
  coastLow: rgb("#54735a"),
  near: rgb("#36665c"),
  nearLow: rgb("#23504d"),
  ground: rgb("#0e2830"),
  ballast: rgb("#2c4850"),
  steel: rgb("#c4b3b1"),
  mast: rgb("#1c3a43"),
  turbine: rgb("#ead6d8"),
  white: rgb("#f3dfd6"),
  stone: rgb("#8f8f94"),
  roof: rgb("#2d3745"),
  barn: rgb("#9a3323"),
  tree: rgb("#214f45"),
  train: rgb("#c93621"),
  trainDeep: rgb("#8f2212"),
  glass: rgb("#14283a"),
};

const NIGHT: Palette = {
  ...DAY,
  skyTop: rgb("#040c18"),
  skyMid: rgb("#0a1e33"),
  skyLow: rgb("#133a50"),
  horizon: rgb("#235a66"),
  cloud: rgb("#2a4f63"),
  far: rgb("#13344a"),
  farther: rgb("#1a4356"),
  sea: rgb("#0c2c40"),
  seaLow: rgb("#123a4c"),
  glint: rgb("#cfe8e6"),
  coast: rgb("#143f3f"),
  coastAlt: rgb("#1b4b45"),
  coastLow: rgb("#103436"),
  near: rgb("#0d2e32"),
  nearLow: rgb("#0a2428"),
  ground: rgb("#07151a"),
  ballast: rgb("#16303a"),
  steel: rgb("#5f8089"),
  mast: rgb("#1a3a44"),
  turbine: rgb("#6f929e"),
  white: rgb("#7f9ca3"),
  stone: rgb("#33505a"),
  roof: rgb("#0a1f27"),
  barn: rgb("#5c2219"),
  tree: rgb("#0b2a2b"),
  train: rgb("#ab2c19"),
  trainDeep: rgb("#7d1e0f"),
  glass: rgb("#0c1f28"),
};

const KEYS = Object.keys(DAY) as PaletteKey[];

export function blend(from: Rgb, to: Rgb, t: number): Rgb {
  return [
    from[0] + (to[0] - from[0]) * t,
    from[1] + (to[1] - from[1]) * t,
    from[2] + (to[2] - from[2]) * t,
  ];
}

export function css(color: Rgb, alpha = 1) {
  return `rgba(${color[0] | 0}, ${color[1] | 0}, ${color[2] | 0}, ${alpha})`;
}

const cache = new Map<number, Palette>();

/** 0 is midday, 0.5 is sunset, 1 is night. */
export function paletteAt(night: number): Palette {
  const step = Math.round(Math.min(1, Math.max(0, night)) * 160);
  const cached = cache.get(step);
  if (cached) return cached;

  const t = step / 160;
  const [from, to, local] = t < 0.5 ? [DAY, DUSK, t * 2] : [DUSK, NIGHT, (t - 0.5) * 2];
  const palette = {} as Palette;
  for (const key of KEYS) palette[key] = blend(from[key], to[key], local);
  cache.set(step, palette);
  return palette;
}
