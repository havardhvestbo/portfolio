import { clamp, paintClouds, paintSea, paintSky, ridge, type Frame } from "./coast";
import { hash, rolling } from "./noise";
import { blend, css, paletteAt, type Palette, type Rgb } from "./palette";
import { CONTACT_WIRE, mast, train } from "./props";

type Ctx = CanvasRenderingContext2D;
type Point = readonly [number, number];

/** The day theme arrives at dusk and the night theme at night, so the city always has its lights on. */
function evening(frame: Frame): Frame {
  const { w, unit, horizon, night } = frame;
  const wide = w > 900;
  return {
    ...frame,
    night: 0.44 + night * 0.56,
    sun: { x: wide ? w / 2 - 312 * unit : w * 0.52, y: horizon - (96 - night * 190) * unit, r: 54 * unit, glow: 4.6 },
    moon: { x: w * (wide ? 0.455 : 0.86), y: horizon * (wide ? 0.34 : 0.21), r: 25 * unit },
  };
}

function shape(ctx: Ctx, points: readonly Point[], fill: string) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  points.forEach(([x, y], index) => (index ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
}

type City = { ctx: Ctx; p: Palette; frame: Frame; base: number; at: (x: number) => number };

function windows(city: City, x: number, top: number, w: number, h: number, columns: number, rows: number, seed: number, share = 0.45) {
  const { ctx, p, frame, base, at } = city;
  const u = frame.unit;
  const cellW = (w / columns) * u;
  const cellH = (h / rows) * u;
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const chance = hash(seed + row * 13.7 + column * 5.3);
      if (chance > share) continue;
      const flicker = chance < 0.02 ? 0.6 + 0.4 * Math.sin(frame.time * 3 + seed) : 1;
      ctx.fillStyle = css(p.lamp, (0.42 + frame.night * 0.5) * flicker);
      ctx.fillRect(at(x) + column * cellW + cellW * 0.22, base - top * u + row * cellH + cellH * 0.24, cellW * 0.56, cellH * 0.5);
    }
  }
}

function slab(city: City, x: number, w: number, h: number, color: Rgb, seed: number, columns = 4, rows = 9, share = 0.45) {
  const { ctx, base, at, frame } = city;
  ctx.fillStyle = css(color);
  ctx.fillRect(at(x), base - h * frame.unit, w * frame.unit + 0.5, h * frame.unit + 2);
  windows(city, x + w * 0.1, h - 6, w * 0.8, h - 16, columns, rows, seed, share);
}

function paintSkiJump(ctx: Ctx, x: number, y: number, u: number, p: Palette) {
  ctx.strokeStyle = css(blend(p.white, p.farther, 0.2));
  ctx.lineCap = "round";
  ctx.lineWidth = 4.5 * u;
  ctx.beginPath();
  ctx.moveTo(x, y - 62 * u);
  ctx.bezierCurveTo(x + 20 * u, y - 46 * u, x + 38 * u, y - 14 * u, x + 78 * u, y - 7 * u);
  ctx.stroke();
  ctx.lineWidth = 3 * u;
  ctx.beginPath();
  ctx.moveTo(x + 1 * u, y - 60 * u);
  ctx.lineTo(x + 13 * u, y + 6 * u);
  ctx.moveTo(x - 7 * u, y - 63 * u);
  ctx.lineTo(x + 6 * u, y - 63 * u);
  ctx.stroke();
}

function crane(city: City, x: number, h: number, reach: number) {
  const { ctx, p, base, at, frame } = city;
  const u = frame.unit;
  const top = base - h * u;
  const swing = Math.sin(frame.time * 0.12 + x) * 0.25 + 0.75;
  ctx.strokeStyle = css(blend(p.lamp, p.roof, 0.35));
  ctx.lineWidth = 2.4 * u;
  ctx.beginPath();
  ctx.moveTo(at(x), base);
  ctx.lineTo(at(x), top - 9 * u);
  ctx.moveTo(at(x) - 22 * u * swing, top);
  ctx.lineTo(at(x) + reach * u * swing, top);
  ctx.moveTo(at(x), top - 9 * u);
  ctx.lineTo(at(x) + reach * 0.75 * u * swing, top);
  ctx.stroke();
  ctx.lineWidth = 1 * u;
  ctx.beginPath();
  ctx.moveTo(at(x) + reach * 0.6 * u * swing, top);
  ctx.lineTo(at(x) + reach * 0.6 * u * swing, top + 30 * u);
  ctx.stroke();
}

export function paintOsloFar(ctx: Ctx, source: Frame) {
  const f = evening(source);
  const p = paletteAt(f.night);
  const u = f.unit;
  // The sunset stays low, so there is a dark sky behind the text above the city.
  paintSky(ctx, f, p, { aurora: false, bands: [0.78, 0.94] });

  const { sun, moon } = f;
  if (sun && source.night < 0.98) {
    ctx.fillStyle = "#ffe0a0";
    ctx.beginPath();
    ctx.arc(sun.x, sun.y, sun.r, 0, Math.PI * 2);
    ctx.fill();
  }
  if (moon && source.night > 0.5) {
    ctx.fillStyle = css([245, 239, 219], (source.night - 0.5) * 2);
    ctx.beginPath();
    ctx.arc(moon.x, moon.y, moon.r, 0, Math.PI * 2);
    ctx.fill();
  }
  paintClouds(ctx, f, p, 5);

  const hill = (x: number) => f.horizon - (26 + rolling(x / (520 * u) + 2, 91) * 92) * u;
  ridge(ctx, f.w, f.horizon + 2, 6, css(p.farther), hill);
  const jump = f.w * 0.5 - 352 * u;
  if (jump > 20 * u) paintSkiJump(ctx, jump, hill(jump + 30 * u) + 6 * u, u, p);
  ridge(ctx, f.w, f.horizon + 2, 6, css(p.far), (x) => f.horizon - (8 + rolling(x / (330 * u) + 9, 97) * 48) * u);

  paintSea(ctx, f, p, f.rail);

  const base = f.horizon + 26 * u;
  const middle = f.w / 2;
  const city: City = { ctx, p, frame: f, base, at: (x) => middle + x * u };
  const stone = blend(p.far, p.roof, 0.34);
  const pale = blend(p.white, p.far, 0.42);
  const dark = blend(p.roof, p.far, 0.2);
  const brick = blend(p.barn, p.roof, 0.5);

  // Ordinary streets, wherever the landmarks are not.
  const reach = Math.ceil(middle / (34 * u)) + 1;
  for (let block = -reach; block <= reach; block += 1) {
    const h = 30 + hash(block + 400) * 46;
    slab(city, block * 34, 35, h, blend(stone, p.far, hash(block + 60) * 0.5), block * 7 + 500, 3, Math.round(h / 13), 0.34);
  }
  crane(city, -222, 146, 30);
  crane(city, 398, 138, 66);

  // City Hall.
  slab(city, -486, 116, 62, brick, 11, 9, 4, 0.5);
  slab(city, -478, 42, 134, blend(brick, p.roof, 0.12), 12, 3, 8, 0.32);
  slab(city, -420, 42, 142, blend(brick, p.roof, 0.12), 13, 3, 8, 0.32);

  // Posthuset and the Plaza.
  slab(city, -186, 40, 156, stone, 21, 4, 13);
  shape(
    ctx,
    [
      [city.at(-134), base],
      [city.at(-134), base - 196 * u],
      [city.at(-112), base - 214 * u],
      [city.at(-88), base - 190 * u],
      [city.at(-88), base],
    ],
    css(blend(p.sea, p.roof, 0.3)),
  );
  windows(city, -130, 186, 38, 176, 5, 16, 33, 0.5);

  // The Barcode.
  const bars: [number, number, Rgb][] = [
    [26, 88, pale],
    [20, 112, dark],
    [30, 98, stone],
    [18, 128, pale],
    [26, 106, dark],
    [22, 120, brick],
    [30, 92, pale],
    [20, 124, stone],
    [26, 104, dark],
    [24, 116, pale],
  ];
  let x = -52;
  bars.forEach(([w, h, color], index) => {
    slab(city, x, w, h, color, 60 + index * 9, Math.max(2, Math.round(w / 8)), Math.round(h / 10), 0.52);
    x += w + 6;
  });

  // The Munch museum, with its top leaning in over the fjord.
  shape(
    ctx,
    [
      [city.at(286), base],
      [city.at(286), base - 116 * u],
      [city.at(272), base - 168 * u],
      [city.at(318), base - 168 * u],
      [city.at(330), base - 116 * u],
      [city.at(330), base],
    ],
    css(blend(p.steel, p.far, 0.3)),
  );
  windows(city, 290, 108, 36, 96, 3, 12, 141, 0.4);
  ctx.fillStyle = css(p.lamp, 0.55 + f.night * 0.3);
  ctx.fillRect(city.at(279), base - 162 * u, 38 * u, 5 * u);

  // The Opera, sliding into the water.
  const marble = blend(p.white, p.far, 0.12);
  shape(
    ctx,
    [
      [city.at(-70), base + 9 * u],
      [city.at(26), base - 40 * u],
      [city.at(164), base - 26 * u],
      [city.at(236), base + 9 * u],
    ],
    css(marble),
  );
  shape(
    ctx,
    [
      [city.at(54), base - 34 * u],
      [city.at(62), base - 62 * u],
      [city.at(126), base - 58 * u],
      [city.at(134), base - 27 * u],
    ],
    css(blend(marble, p.far, 0.3)),
  );
  shape(
    ctx,
    [
      [city.at(34), base + 3 * u],
      [city.at(46), base - 22 * u],
      [city.at(148), base - 15 * u],
      [city.at(160), base + 3 * u],
    ],
    css(p.lamp, 0.7 + f.night * 0.2),
  );

  // Lights on the water.
  for (let i = 0; i < 46; i += 1) {
    const along = (hash(i + 700) - 0.5) * 1000;
    const wobble = Math.sin(f.time * (1 + hash(i)) + i) * 3 * u;
    const depth = (12 + hash(i + 720) * 34) * u;
    ctx.fillStyle = css(p.lamp, (0.1 + hash(i + 740) * 0.2) * (0.6 + f.night * 0.6));
    ctx.fillRect(city.at(along) + wobble, base + depth, (5 + hash(i + 760) * 18) * u, 2 * u);
  }
}

export function paintOsloNear(ctx: Ctx, source: Frame) {
  const f = evening(source);
  const p = paletteAt(f.night);
  const { unit: u, rail, w, h } = f;

  ctx.fillStyle = css(p.nearLow);
  ctx.fillRect(0, rail - 16 * u, w, 20 * u);
  ctx.fillStyle = css(blend(p.near, p.steel, 0.3));
  ctx.fillRect(0, rail - 18 * u, w, 3 * u);

  // People on the quay, waiting for the train.
  const people = Math.round(w / (46 * u));
  for (let i = 0; i < people; i += 1) {
    if (hash(i + 830) < 0.42) continue;
    const x = (i + hash(i + 810) * 0.7) * 46 * u;
    const tall = (19 + hash(i + 850) * 7) * u;
    const sway = Math.sin(f.time * 1.2 + i * 2) * 0.6 * u;
    ctx.fillStyle = css(blend([p.barn, p.sea, p.roof, p.coastAlt][Math.floor(hash(i + 870) * 4)], p.roof, 0.35));
    ctx.beginPath();
    ctx.roundRect(x - 3.4 * u + sway, rail - 17 * u - tall * 0.78, 6.8 * u, tall * 0.8, 3 * u);
    ctx.fill();
    ctx.fillStyle = css(blend([232, 186, 152], p.roof, 0.3 + f.night * 0.3));
    ctx.beginPath();
    ctx.arc(x + sway, rail - 17 * u - tall * 0.9, 3 * u, 0, Math.PI * 2);
    ctx.fill();
  }

  const spacing = 330 * u;
  ctx.strokeStyle = css(p.mast, 0.9);
  ctx.lineWidth = 1.3 * u;
  ctx.beginPath();
  ctx.moveTo(0, rail - CONTACT_WIRE * u);
  ctx.lineTo(w, rail - CONTACT_WIRE * u);
  ctx.stroke();
  for (let x = (w / 2) % spacing; x < w + spacing; x += spacing) mast(ctx, x - spacing / 2, rail, u, p);

  train(ctx, f.trainFront, rail, u, f.cars, p, clamp(f.night));

  ctx.fillStyle = css(p.ballast);
  ctx.fillRect(0, rail + 2 * u, w, 10 * u);
  ctx.fillStyle = css(p.steel);
  ctx.fillRect(0, rail, w, 2.4 * u);
  ctx.fillStyle = css(paletteAt(source.night).ground);
  ctx.fillRect(0, rail + 11 * u, w, h - rail);
}
