import { hash, noise, peaks, rolling } from "./noise";
import { blend, css, paletteAt, type Palette, type Rgb } from "./palette";
import { bales, CONTACT_WIRE, farm, gull, lighthouse, mast, sheep, spruce, stoneWall, train, turbine, windbentTree } from "./props";

type Ctx = CanvasRenderingContext2D;

export type Light = {
  x: number;
  y: number;
  r: number;
  /** How far the light reaches into the sky, in radii. */
  glow?: number;
};

export type Frame = {
  w: number;
  h: number;
  /** Size of one design pixel. */
  unit: number;
  horizon: number;
  shore: number;
  rail: number;
  /** Seconds since the scene started. */
  time: number;
  /** Distance the train has covered, in pixels. */
  travel: number;
  night: number;
  pointerX: number;
  pointerY: number;
  sun?: Light;
  moon?: Light;
  trainFront: number;
  cars: number;
};

export const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));

const wrap = (value: number, size: number) => ((value % size) + size) % size;

export function ridge(ctx: Ctx, w: number, bottom: number, step: number, fill: string | CanvasGradient, heightAt: (x: number) => number) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(-step, bottom);
  for (let x = -step; x <= w + step; x += step) ctx.lineTo(x, heightAt(x));
  ctx.lineTo(w + step, bottom);
  ctx.closePath();
  ctx.fill();
}

function eachCell(w: number, offset: number, size: number, margin: number, draw: (cell: number, x: number) => void) {
  const first = Math.floor((offset - margin) / size);
  const last = Math.floor((offset + w + margin) / size);
  for (let cell = first; cell <= last; cell += 1) draw(cell, cell * size - offset);
}

let auroraStrip: HTMLCanvasElement | null = null;
let auroraSheet: HTMLCanvasElement | null = null;

function getAuroraStrip() {
  if (auroraStrip) return auroraStrip;
  const strip = document.createElement("canvas");
  strip.width = 1;
  strip.height = 160;
  const ctx = strip.getContext("2d");
  if (!ctx) return null;
  const curtain = ctx.createLinearGradient(0, 0, 0, 160);
  curtain.addColorStop(0, "rgba(120, 110, 220, 0)");
  curtain.addColorStop(0.32, "rgba(96, 150, 214, 0.28)");
  curtain.addColorStop(0.7, "rgba(74, 222, 170, 0.62)");
  curtain.addColorStop(0.9, "rgba(150, 255, 200, 0.9)");
  curtain.addColorStop(1, "rgba(120, 255, 190, 0)");
  ctx.fillStyle = curtain;
  ctx.fillRect(0, 0, 1, 160);
  auroraStrip = strip;
  return strip;
}

/** Drawn one column per few pixels on a small sheet, then stretched so the curtains stay soft. */
function paintAurora(ctx: Ctx, f: Frame, strength: number) {
  const strip = getAuroraStrip();
  auroraSheet ??= document.createElement("canvas");
  const columns = Math.min(300, Math.ceil(f.w / 5));
  const rows = 150;
  if (auroraSheet.width !== columns || auroraSheet.height !== rows) {
    auroraSheet.width = columns;
    auroraSheet.height = rows;
  }
  const sheet = auroraSheet.getContext("2d");
  if (!strip || !sheet) return;

  sheet.globalCompositeOperation = "source-over";
  sheet.clearRect(0, 0, columns, rows);
  sheet.globalCompositeOperation = "lighter";
  for (let band = 0; band < 2; band += 1) {
    for (let column = 0; column < columns; column += 1) {
      const u = ((column / columns) * f.w) / (f.unit * 1000) + band * 3.7;
      const drift = f.time * (0.05 + band * 0.02);
      const fold = noise(u * 2.2 + drift, 61 + band) * 0.5 + noise(u * 9 - drift * 1.7, 67 + band) * 0.3 + noise(u * 34 + drift * 3, 71 + band) * 0.2;
      const base = rows * (0.4 + band * 0.17 + Math.sin(u * 4.4 + drift * 2) * 0.09);
      const height = rows * (0.24 + fold * 0.34);
      sheet.globalAlpha = Math.min(1, (0.1 + fold * fold * 0.95) * (band ? 0.6 : 1));
      sheet.drawImage(strip, column, base - height, 1, height);
    }
  }

  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = strength;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(auroraSheet, 0, 0, f.w, f.horizon);
  ctx.restore();
}

type SkyOptions = {
  aurora?: boolean;
  /** How far down the sky its middle and low colours sit. */
  bands?: readonly [number, number];
};

export function paintSky(ctx: Ctx, f: Frame, p: Palette, { aurora = true, bands = [0.5, 0.86] }: SkyOptions = {}) {
  const sky = ctx.createLinearGradient(0, 0, 0, f.horizon);
  sky.addColorStop(0, css(p.skyTop));
  sky.addColorStop(bands[0], css(p.skyMid));
  sky.addColorStop(bands[1], css(p.skyLow));
  sky.addColorStop(1, css(p.horizon));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, f.w, f.horizon + 1);

  const dark = clamp((f.night - 0.62) / 0.38);
  if (dark > 0) {
    ctx.fillStyle = "#eaf6ff";
    const stars = Math.round(clamp(f.w / 1440, 0.4, 1.3) * 150);
    for (let i = 0; i < stars; i += 1) {
      const twinkle = 0.55 + 0.45 * Math.sin(f.time * (0.6 + hash(i) * 1.6) + i * 2.4);
      const size = (0.8 + hash(i + 77) * 1.5) * Math.max(0.8, f.unit);
      ctx.globalAlpha = dark * twinkle * (0.35 + hash(i + 31) * 0.65);
      ctx.fillRect(hash(i + 900) * f.w, Math.pow(hash(i + 500), 1.35) * f.horizon * 0.94, size, size);
    }
    ctx.globalAlpha = 1;
    if (aurora) paintAurora(ctx, f, dark);
  }

  const halos: [Light | undefined, Rgb, number, number][] = [
    [f.sun, [255, 226, 150], 9, clamp(1 - Math.max(0, f.night - 0.5) * 3) * 0.85],
    [f.moon, [190, 226, 235], 7, clamp((f.night - 0.5) * 2) * 0.5],
  ];
  for (const [light, color, reach, alpha] of halos) {
    if (!light || alpha <= 0) continue;
    const spread = light.glow ?? reach;
    const halo = ctx.createRadialGradient(light.x, light.y, light.r * 0.6, light.x, light.y, light.r * spread);
    for (const stop of [0, 0.12, 0.25, 0.4, 0.55, 0.7, 0.85, 1]) halo.addColorStop(stop, css(color, alpha * (1 - stop) ** 3));
    ctx.fillStyle = halo;
    ctx.fillRect(light.x - light.r * spread, light.y - light.r * spread, light.r * spread * 2, light.r * spread * 2);
  }
}

export function paintClouds(ctx: Ctx, f: Frame, p: Palette, count: number) {
  const u = f.unit;
  const span = f.w + 520 * u;
  for (let i = 0; i < count; i += 1) {
    const size = (0.6 + hash(i + 12) * 0.8) * u;
    const x = wrap(hash(i + 3) * span - f.travel * 0.018 - f.time * (2 + i) * u - f.pointerX * 6 * u, span) - 260 * u;
    const y = f.horizon * (0.13 + hash(i + 21) * 0.56);
    ctx.fillStyle = css(p.cloud, 0.62 - f.night * 0.42);
    ctx.beginPath();
    ctx.roundRect(x, y, 190 * size, 22 * size, 11 * size);
    ctx.roundRect(x + 42 * size, y - 17 * size, 96 * size, 26 * size, 13 * size);
    ctx.roundRect(x + 104 * size, y + 14 * size, 132 * size, 18 * size, 9 * size);
    ctx.fill();
  }
}

export function paintSea(ctx: Ctx, f: Frame, p: Palette, bottom: number) {
  const u = f.unit;
  const sea = ctx.createLinearGradient(0, f.horizon, 0, bottom);
  sea.addColorStop(0, css(p.seaLow));
  sea.addColorStop(0.5, css(p.sea));
  sea.addColorStop(1, css(p.sea));
  ctx.fillStyle = sea;
  ctx.fillRect(0, f.horizon, f.w, bottom - f.horizon + 1);

  const light = f.night > 0.5 ? f.moon : f.sun;
  const depth = bottom - f.horizon;
  for (let i = 0; i < 70; i += 1) {
    const near = hash(i + 5);
    const y = f.horizon + depth * (0.03 + near * 0.95);
    const pool = light && i % 3 !== 0 ? light.x + (hash(i + 45) - 0.5) * (90 + near * 260) * u : hash(i + 88) * f.w;
    const flicker = 0.5 + 0.5 * Math.sin(f.time * (1.1 + hash(i) * 1.7) + i * 1.9);
    ctx.fillStyle = css(p.glint, flicker * (light && i % 3 !== 0 ? 0.75 : 0.22));
    const width = (7 + near * 44) * u;
    ctx.fillRect(pool - width / 2, y, width, Math.max(1, (0.9 + near * 1.6) * u));
  }
}

function paintMountains(ctx: Ctx, f: Frame, p: Palette) {
  const u = f.unit;
  const rows = [
    { parallax: 0.018, period: 430, height: 128, seed: 31, color: p.farther },
    { parallax: 0.042, period: 300, height: 82, seed: 47, color: p.far },
  ];
  for (const row of rows) {
    const offset = f.travel * row.parallax + f.pointerX * 60 * row.parallax * u;
    const haze = ctx.createLinearGradient(0, f.horizon - row.height * u, 0, f.horizon);
    haze.addColorStop(0, css(row.color));
    haze.addColorStop(1, css(blend(row.color, p.skyLow, 0.55)));
    ridge(ctx, f.w, f.horizon + 1, 5, haze, (x) => {
      const t = (x + offset) / (row.period * u);
      // Long gaps of open horizon, so the mountains read as headlands across the water.
      const presence = clamp((noise(t * 0.34, row.seed + 3) - 0.3) * 2.6);
      return f.horizon - peaks(t, row.seed) * row.height * u * presence;
    });
  }
}

export function paintCoastFar(ctx: Ctx, f: Frame) {
  const p = paletteAt(f.night);
  const u = f.unit;
  paintSky(ctx, f, p);
  paintClouds(ctx, f, p, 6);
  paintMountains(ctx, f, p);
  paintSea(ctx, f, p, f.shore + 40 * u);

  for (let i = 0; i < 4; i += 1) {
    const orbit = f.time * (0.16 + i * 0.03) + i * 1.7;
    const x = f.w * (0.7 + Math.cos(orbit) * 0.13) + i * 26 * u;
    const y = f.horizon * (0.72 + Math.sin(orbit * 1.4) * 0.08) + i * 9 * u;
    gull(ctx, x, y, u * (0.6 + i * 0.12), Math.sin(f.time * 5.2 + i * 1.3), p, 0.95 - f.night * 0.75);
  }
}

const COAST_STOPS = ["turbines", "farm", "trees", "turbines", "lighthouse", "spruces", "farm"] as const;
const FIELD_STOPS = ["wall", "sheep", "bales", "trees", "sheep", "wall", "gap", "bales"] as const;

export type NearOptions = { train?: boolean; masts?: boolean; ground?: boolean };

export function paintCoastNear(ctx: Ctx, f: Frame, { train: withTrain = true, masts = true, ground = true }: NearOptions = {}) {
  const p = paletteAt(f.night);
  const u = f.unit;
  const { w, h, rail, shore } = f;

  const coastShift = f.travel * 0.2 + f.pointerX * 13 * u;
  const coastAt = (x: number) => shore - rolling((x + coastShift) / (560 * u), 11) * 58 * u;

  eachCell(w, coastShift, 390 * u, 260 * u, (cell, cellX) => {
    const kind = COAST_STOPS[wrap(cell, COAST_STOPS.length)];
    const x = cellX + hash(cell + 9) * 110 * u;
    if (kind === "turbines") {
      for (let i = 0; i < 3; i += 1) {
        const tx = x + i * 92 * u + hash(cell * 3 + i) * 24 * u;
        const size = (150 - i * 26 + hash(cell + i * 5) * 22) * u;
        turbine(ctx, tx, coastAt(tx) + 4 * u, size, f.time * (0.85 - i * 0.1) + i * 1.3 + cell, p, f.night, f.time + i);
      }
    } else if (kind === "lighthouse") {
      lighthouse(ctx, x + 40 * u, coastAt(x + 40 * u) + 3 * u, u, p, f.night, f.time);
    }
  });

  ridge(ctx, w, rail, 6, css(p.coast), coastAt);
  ridge(ctx, w, rail, 6, css(p.coastAlt), (x) => coastAt(x) + (15 + noise((x + coastShift) / (260 * u), 41) * 16) * u);
  ridge(ctx, w, rail, 6, css(p.coastLow), (x) => coastAt(x) + (27 + noise((x + coastShift) / (310 * u), 43) * 24) * u);

  eachCell(w, coastShift, 390 * u, 260 * u, (cell, cellX) => {
    const kind = COAST_STOPS[wrap(cell, COAST_STOPS.length)];
    const x = cellX + hash(cell + 9) * 110 * u;
    if (kind === "farm") {
      const flat = Math.max(coastAt(x), coastAt(x + 70 * u), coastAt(x + 128 * u));
      farm(ctx, x, flat + 3 * u, u * 0.92, p, f.night);
      windbentTree(ctx, x + 146 * u, coastAt(x + 146 * u) + 3 * u, u * 0.8, p, Math.sin(f.time * 1.3 + cell));
    } else if (kind === "trees" || kind === "spruces") {
      for (let i = 0; i < 5; i += 1) {
        const tx = x + i * 31 * u + hash(cell + i) * 16 * u;
        if (kind === "trees") windbentTree(ctx, tx, coastAt(tx) + 4 * u, u * (0.62 + hash(i + cell) * 0.3), p, Math.sin(f.time * 1.2 + i));
        else spruce(ctx, tx, coastAt(tx) + 5 * u, u * (0.7 + hash(i + cell) * 0.45), p);
      }
    }
  });

  const fieldShift = f.travel * 0.5 + f.pointerX * 24 * u;
  const fieldAt = (x: number) => rail - 13 * u - rolling((x + fieldShift) / (470 * u), 23) * 38 * u;
  const fieldBottom = ground ? rail + 4 * u : h;
  ridge(ctx, w, fieldBottom, 6, css(p.near), fieldAt);
  ridge(ctx, w, fieldBottom, 6, css(p.nearLow), (x) => fieldAt(x) + (13 + noise((x + fieldShift) / (240 * u), 53) * 15) * u);

  eachCell(w, fieldShift, 215 * u, 200 * u, (cell, cellX) => {
    const kind = FIELD_STOPS[wrap(cell, FIELD_STOPS.length)];
    const x = cellX + hash(cell + 19) * 60 * u;
    if (kind === "wall") stoneWall(ctx, x, 150 * u, u, cell * 13, p, fieldAt);
    if (kind === "bales") bales(ctx, x, 3 + Math.floor(hash(cell) * 3), u, p, fieldAt);
    if (kind === "trees") {
      windbentTree(ctx, x, fieldAt(x), u * 1.15, p, Math.sin(f.time * 1.4 + cell));
      windbentTree(ctx, x + 44 * u, fieldAt(x + 44 * u), u * 0.9, p, Math.sin(f.time * 1.4 + cell + 1));
    }
    if (kind === "sheep") {
      for (let i = 0; i < 4; i += 1) {
        const sx = x + i * 27 * u + hash(cell + i * 7) * 14 * u;
        sheep(ctx, sx, fieldAt(sx) + 2 * u, u, p, clamp(Math.sin(f.time * 0.7 + i * 2 + cell) * 2 + 0.5));
      }
    }
  });

  if (masts) {
    const spacing = 330 * u;
    const mastShift = f.travel + f.pointerX * 34 * u;
    ctx.strokeStyle = css(p.mast, 0.85);
    ctx.lineWidth = 1.3 * u;
    ctx.beginPath();
    ctx.moveTo(0, rail - CONTACT_WIRE * u);
    ctx.lineTo(w, rail - CONTACT_WIRE * u);
    eachCell(w, mastShift, spacing, spacing, (_, x) => {
      ctx.moveTo(x + 26 * u, rail - 92 * u);
      ctx.quadraticCurveTo(x + 26 * u + spacing / 2, rail - 68 * u, x + 26 * u + spacing, rail - 92 * u);
    });
    ctx.stroke();
    eachCell(w, mastShift, spacing, spacing, (_, x) => mast(ctx, x, rail, u, p));
  }

  if (withTrain) train(ctx, f.trainFront, rail, u, f.cars, p, f.night);

  if (ground) {
    ctx.fillStyle = css(p.ballast);
    ctx.fillRect(0, rail + 2 * u, w, 10 * u);
    ctx.fillStyle = css(p.ground, 0.5);
    const sleeper = 15 * u;
    for (let x = -wrap(f.travel, sleeper); x < w; x += sleeper) ctx.fillRect(x, rail + 3.5 * u, 8 * u, 3 * u);
    ctx.fillStyle = css(p.steel);
    ctx.fillRect(0, rail, w, 2.4 * u);
    ctx.fillStyle = css(p.ground);
    ctx.fillRect(0, rail + 11 * u, w, h - rail);
  }
}
