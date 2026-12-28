import { hash } from "./noise";
import { blend, css, type Palette } from "./palette";

type Ctx = CanvasRenderingContext2D;

const TAU = Math.PI * 2;

function box(ctx: Ctx, x: number, y: number, w: number, h: number, r: number | number[]) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function disc(ctx: Ctx, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

function shape(ctx: Ctx, points: readonly (readonly [number, number])[]) {
  ctx.beginPath();
  points.forEach(([x, y], index) => (index ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
}

export function turbine(ctx: Ctx, x: number, y: number, size: number, angle: number, p: Palette, night: number, time: number) {
  const hub = y - size;
  ctx.fillStyle = css(p.turbine);
  shape(ctx, [
    [x - size * 0.02, y],
    [x - size * 0.009, hub],
    [x + size * 0.009, hub],
    [x + size * 0.02, y],
  ]);
  ctx.fillStyle = css(blend(p.turbine, p.far, 0.45));
  shape(ctx, [
    [x + size * 0.004, y],
    [x + size * 0.002, hub],
    [x + size * 0.009, hub],
    [x + size * 0.02, y],
  ]);

  ctx.save();
  ctx.translate(x, hub);
  ctx.fillStyle = css(p.turbine);
  for (let blade = 0; blade < 3; blade += 1) {
    ctx.save();
    ctx.rotate(angle + (blade * TAU) / 3);
    ctx.beginPath();
    ctx.moveTo(-size * 0.012, 0);
    ctx.quadraticCurveTo(-size * 0.034, -size * 0.13, -size * 0.004, -size * 0.56);
    ctx.lineTo(size * 0.005, -size * 0.56);
    ctx.quadraticCurveTo(size * 0.014, -size * 0.16, size * 0.012, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  disc(ctx, 0, 0, size * 0.022);
  ctx.restore();

  if (night > 0.6) {
    const pulse = Math.max(0, Math.sin(time * 2.1));
    ctx.fillStyle = `rgba(255, 92, 70, ${(night - 0.6) * 2.5 * pulse})`;
    disc(ctx, x, hub - size * 0.03, size * 0.017);
    ctx.fillStyle = `rgba(255, 92, 70, ${(night - 0.6) * 0.5 * pulse})`;
    disc(ctx, x, hub - size * 0.03, size * 0.06);
  }
}

export function lighthouse(ctx: Ctx, x: number, y: number, s: number, p: Palette, night: number, time: number) {
  const height = 96 * s;
  const lamp = y - height - 7 * s;

  if (night > 0.45) {
    const turn = Math.cos(time * 0.8);
    const reach = 560 * s * turn;
    const spread = 34 * s * Math.abs(turn) + 6 * s;
    const alpha = (night - 0.45) * 0.62 * (0.35 + Math.abs(turn) * 0.65);
    for (const side of [1, -1]) {
      const glow = ctx.createLinearGradient(x, 0, x + reach * side, 0);
      glow.addColorStop(0, css(p.lamp, alpha));
      glow.addColorStop(1, css(p.lamp, 0));
      ctx.fillStyle = glow;
      shape(ctx, [
        [x, lamp - 3 * s],
        [x + reach * side, lamp - spread],
        [x + reach * side, lamp + spread],
        [x, lamp + 3 * s],
      ]);
    }
  }

  ctx.fillStyle = css(p.white);
  shape(ctx, [
    [x - 13 * s, y + 2 * s],
    [x - 8 * s, y - height],
    [x + 8 * s, y - height],
    [x + 13 * s, y + 2 * s],
  ]);
  ctx.fillStyle = css(p.barn);
  shape(ctx, [
    [x - 11.4 * s, y - 28 * s],
    [x - 9.9 * s, y - 58 * s],
    [x + 9.9 * s, y - 58 * s],
    [x + 11.4 * s, y - 28 * s],
  ]);
  ctx.fillStyle = css(p.roof, 0.18);
  shape(ctx, [
    [x + 3 * s, y + 2 * s],
    [x + 2 * s, y - height],
    [x + 8 * s, y - height],
    [x + 13 * s, y + 2 * s],
  ]);
  ctx.fillStyle = css(p.roof);
  box(ctx, x - 12 * s, y - height - 2 * s, 24 * s, 3.5 * s, 1 * s);
  ctx.fillStyle = css(night > 0.4 ? p.lamp : p.glass);
  box(ctx, x - 6 * s, y - height - 14 * s, 12 * s, 12 * s, 1.5 * s);
  ctx.fillStyle = css(p.barn);
  ctx.beginPath();
  ctx.ellipse(x, y - height - 14 * s, 8 * s, 6 * s, 0, Math.PI, TAU);
  ctx.fill();

  ctx.fillStyle = css(p.white);
  box(ctx, x + 15 * s, y - 17 * s, 40 * s, 19 * s, 0);
  ctx.fillStyle = css(p.barn);
  shape(ctx, [
    [x + 12 * s, y - 16 * s],
    [x + 19 * s, y - 28 * s],
    [x + 51 * s, y - 28 * s],
    [x + 58 * s, y - 16 * s],
  ]);
  ctx.fillStyle = css(night > 0.4 ? p.lamp : p.glass);
  for (const offset of [21, 32, 43]) ctx.fillRect(x + offset * s, y - 12 * s, 5 * s, 6 * s);
}

export function farm(ctx: Ctx, x: number, y: number, s: number, p: Palette, night: number) {
  const lit = css(night > 0.4 ? p.lamp : p.glass);

  ctx.fillStyle = css(p.barn);
  box(ctx, x, y - 25 * s, 72 * s, 28 * s, 0);
  shape(ctx, [
    [x, y - 24 * s],
    [x + 11 * s, y - 45 * s],
    [x + 22 * s, y - 24 * s],
  ]);
  ctx.fillStyle = css(p.roof);
  shape(ctx, [
    [x + 9 * s, y - 47 * s],
    [x + 63 * s, y - 47 * s],
    [x + 76 * s, y - 23 * s],
    [x + 22 * s, y - 23 * s],
  ]);
  ctx.fillStyle = css(p.white);
  box(ctx, x + 6.5 * s, y - 15 * s, 9 * s, 18 * s, 0);
  for (const offset of [31, 45, 59]) ctx.fillRect(x + offset * s, y - 16 * s, 6 * s, 6 * s);

  const hx = x + 92 * s;
  ctx.fillStyle = css(p.white);
  box(ctx, hx, y - 21 * s, 36 * s, 24 * s, 0);
  shape(ctx, [
    [hx, y - 20 * s],
    [hx + 9 * s, y - 36 * s],
    [hx + 18 * s, y - 20 * s],
  ]);
  ctx.fillStyle = css(p.roof);
  shape(ctx, [
    [hx + 7.5 * s, y - 38 * s],
    [hx + 30 * s, y - 38 * s],
    [hx + 40 * s, y - 19 * s],
    [hx + 18 * s, y - 19 * s],
  ]);
  ctx.fillStyle = css(p.barn);
  ctx.fillRect(hx + 25 * s, y - 44 * s, 4.5 * s, 9 * s);
  ctx.fillStyle = lit;
  ctx.fillRect(hx + 6.5 * s, y - 14 * s, 5 * s, 6 * s);
  ctx.fillRect(hx + 21 * s, y - 14 * s, 5 * s, 6 * s);
  ctx.fillRect(hx + 29 * s, y - 14 * s, 5 * s, 6 * s);
}

/** Jæren's trees lean the way the wind has pushed them. */
export function windbentTree(ctx: Ctx, x: number, y: number, s: number, p: Palette, sway: number) {
  const lean = 13 * s + sway * 1.6 * s;
  ctx.strokeStyle = css(blend(p.tree, p.roof, 0.6));
  ctx.lineWidth = 2.6 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, y + 2 * s);
  ctx.quadraticCurveTo(x + 1 * s, y - 13 * s, x + lean, y - 27 * s);
  ctx.stroke();
  ctx.fillStyle = css(p.tree);
  ctx.beginPath();
  ctx.ellipse(x + lean + 4 * s, y - 31 * s, 19 * s, 9.5 * s, -0.24, 0, TAU);
  ctx.ellipse(x + lean + 15 * s, y - 36 * s, 14 * s, 7 * s, -0.24, 0, TAU);
  ctx.fill();
}

export function spruce(ctx: Ctx, x: number, y: number, s: number, p: Palette) {
  ctx.fillStyle = css(p.tree);
  for (let tier = 0; tier < 3; tier += 1) {
    const base = y - tier * 11 * s + 2 * s;
    const half = (12.5 - tier * 3) * s;
    shape(ctx, [
      [x - half, base],
      [x, base - 22 * s],
      [x + half, base],
    ]);
  }
}

/** The white wrapped bales Norwegians call tractor eggs. */
export function bales(ctx: Ctx, x: number, count: number, s: number, p: Palette, ground: (x: number) => number) {
  for (let i = 0; i < count; i += 1) {
    const bx = x + i * 21 * s;
    const by = ground(bx + 8 * s) + 1.5 * s;
    ctx.fillStyle = css(p.white);
    box(ctx, bx, by - 15 * s, 18 * s, 15 * s, 6 * s);
    ctx.fillStyle = css(p.roof, 0.15);
    box(ctx, bx, by - 6 * s, 18 * s, 6 * s, [0, 0, 6 * s, 6 * s]);
  }
}

export function sheep(ctx: Ctx, x: number, y: number, s: number, p: Palette, graze: number) {
  ctx.strokeStyle = css(p.roof);
  ctx.lineWidth = 1.4 * s;
  ctx.beginPath();
  for (const leg of [-4, -1.5, 3, 5]) {
    ctx.moveTo(x + leg * s, y - 5 * s);
    ctx.lineTo(x + leg * s, y + 1.5 * s);
  }
  ctx.stroke();
  ctx.fillStyle = css(p.white);
  ctx.beginPath();
  ctx.ellipse(x, y - 7.5 * s, 8.2 * s, 5 * s, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = css(p.roof);
  ctx.beginPath();
  ctx.ellipse(x + 9 * s, y - (8.5 - graze * 5.5) * s, 3.2 * s, 2.3 * s, 0.35, 0, TAU);
  ctx.fill();
}

export function stoneWall(ctx: Ctx, from: number, length: number, s: number, seed: number, p: Palette, ground: (x: number) => number) {
  const count = Math.floor(length / (7.2 * s));
  for (let i = 0; i < count; i += 1) {
    const x = from + i * 7.2 * s;
    const tone = hash(seed + i * 3.1);
    const y = ground(x) + 1 * s;
    ctx.fillStyle = css(blend(p.stone, p.roof, tone * 0.42));
    box(ctx, x, y - (6.5 + tone * 2.5) * s, (7.4 + tone * 1.4) * s, 8.5 * s, 2.8 * s);
  }
}

export function gull(ctx: Ctx, x: number, y: number, s: number, flap: number, p: Palette, alpha: number) {
  ctx.strokeStyle = css(p.cloud, alpha);
  ctx.lineWidth = 2 * s;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const lift = (4 + flap * 4.5) * s;
  ctx.beginPath();
  ctx.moveTo(x - 12 * s, y - lift);
  ctx.quadraticCurveTo(x - 5 * s, y - lift * 0.7, x, y);
  ctx.quadraticCurveTo(x + 5 * s, y - lift * 0.7, x + 12 * s, y - lift);
  ctx.stroke();
}

export function mast(ctx: Ctx, x: number, rail: number, s: number, p: Palette) {
  ctx.strokeStyle = css(p.mast);
  ctx.lineCap = "butt";
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(x, rail + 8 * s);
  ctx.lineTo(x, rail - 104 * s);
  ctx.stroke();
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.moveTo(x, rail - 100 * s);
  ctx.lineTo(x + 26 * s, rail - 92 * s);
  ctx.moveTo(x, rail - 82 * s);
  ctx.lineTo(x + 26 * s, rail - 92 * s);
  ctx.lineTo(x + 25 * s, rail - 76 * s);
  ctx.moveTo(x, rail - 80 * s);
  ctx.lineTo(x + 25 * s, rail - 76 * s);
  ctx.stroke();
}

export const CONTACT_WIRE = 75;
export const CAR_LENGTH = 172;
export const CAR_GAP = 4;

/** An electric multiple unit heading right, with `front` as the tip of its nose. */
export function train(ctx: Ctx, front: number, rail: number, s: number, cars: number, p: Palette, night: number) {
  const height = 43 * s;
  const top = rail - height - 7 * s;
  const bottom = top + height;
  const car = CAR_LENGTH * s;
  const nose = 50 * s;
  const lit = Math.max(0, night - 0.25) / 0.75;

  if (night > 0.35) {
    const reach = 340 * s;
    const beam = ctx.createLinearGradient(front, 0, front + reach, 0);
    beam.addColorStop(0, css(p.lamp, 0.42 * lit));
    beam.addColorStop(1, css(p.lamp, 0));
    ctx.fillStyle = beam;
    shape(ctx, [
      [front - 4 * s, bottom - 12 * s],
      [front + reach, bottom - 42 * s],
      [front + reach, rail + 3 * s],
      [front - 4 * s, bottom - 5 * s],
    ]);
  }

  for (let i = 0; i < cars; i += 1) {
    const right = front - i * (car + CAR_GAP * s);
    const left = right - car;
    const isFront = i === 0;
    const isRear = i === cars - 1;

    ctx.fillStyle = css(p.roof);
    for (const spot of [0.2, 0.8]) {
      const bogie = left + car * spot;
      box(ctx, bogie - 16 * s, bottom - 2 * s, 32 * s, 6 * s, 2 * s);
      disc(ctx, bogie - 9 * s, rail - 4.2 * s, 4.2 * s);
      disc(ctx, bogie + 9 * s, rail - 4.2 * s, 4.2 * s);
    }

    if (i === 1) {
      ctx.strokeStyle = css(p.roof);
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath();
      ctx.moveTo(left + car * 0.42, top);
      ctx.lineTo(left + car * 0.54, rail - (CONTACT_WIRE - 12) * s);
      ctx.lineTo(left + car * 0.46, rail - CONTACT_WIRE * s);
      ctx.moveTo(left + car * 0.42, rail - CONTACT_WIRE * s);
      ctx.lineTo(left + car * 0.5, rail - CONTACT_WIRE * s);
      ctx.stroke();
    }

    ctx.save();
    ctx.beginPath();
    if (isRear) {
      ctx.moveTo(left + nose, top);
      ctx.bezierCurveTo(left + nose * 0.46, top, left + nose * 0.13, top + height * 0.3, left, top + height * 0.72);
      ctx.quadraticCurveTo(left - 1 * s, bottom, left + 8 * s, bottom);
    } else {
      ctx.moveTo(left + 3 * s, top);
      ctx.quadraticCurveTo(left, top, left, top + 3 * s);
      ctx.lineTo(left, bottom);
    }
    if (isFront) {
      ctx.lineTo(right - 8 * s, bottom);
      ctx.quadraticCurveTo(right + 1 * s, bottom, right, top + height * 0.72);
      ctx.bezierCurveTo(right - nose * 0.13, top + height * 0.3, right - nose * 0.46, top, right - nose, top);
    } else {
      ctx.lineTo(right, bottom);
      ctx.lineTo(right, top + 3 * s);
      ctx.quadraticCurveTo(right, top, right - 3 * s, top);
    }
    ctx.closePath();
    ctx.fillStyle = css(p.train);
    ctx.fill();
    ctx.clip();

    ctx.fillStyle = css(blend(p.train, p.white, 0.26));
    ctx.fillRect(left, top, car, 2.6 * s);
    ctx.fillStyle = css(p.trainDeep);
    ctx.fillRect(left, bottom - 7 * s, car, 7 * s);
    ctx.fillStyle = css(p.white);
    ctx.fillRect(left, top + height * 0.66, car, 2.4 * s);

    const glassLeft = left + (isRear ? nose * 0.05 : 9 * s);
    const glassRight = right - (isFront ? nose * 0.05 : 9 * s);
    const glassTop = top + height * 0.19;
    const glassHeight = height * 0.36;
    ctx.fillStyle = css(p.glass);
    box(ctx, glassLeft, glassTop, glassRight - glassLeft, glassHeight, 5 * s);

    const paneLeft = isRear ? left + nose * 0.95 : left + 14 * s;
    const paneRight = isFront ? right - nose * 0.95 : right - 14 * s;
    const panes = Math.max(3, Math.round((paneRight - paneLeft) / (21 * s)));
    const pitch = (paneRight - paneLeft) / panes;
    const doorway = left + car * (isRear ? 0.62 : 0.38);
    for (let pane = 0; pane < panes; pane += 1) {
      if (Math.abs(paneLeft + (pane + 0.5) * pitch - doorway) < pitch / 2 + 7 * s) continue;
      const occupied = hash(i * 17 + pane * 5 + 3) > 0.22;
      ctx.fillStyle = occupied ? css(p.lamp, 0.1 + lit * 0.82) : css(p.steel, 0.14);
      box(ctx, paneLeft + pane * pitch + 1.6 * s, glassTop + 3 * s, pitch - 3.2 * s, glassHeight - 6 * s, 2.4 * s);
    }

    ctx.fillStyle = css(blend(p.train, p.white, 0.16));
    ctx.fillRect(doorway - 9 * s, top + 5 * s, 18 * s, height - 12 * s);
    ctx.fillStyle = css(p.glass);
    box(ctx, doorway - 6.5 * s, glassTop, 5.8 * s, height * 0.42, 2 * s);
    box(ctx, doorway + 0.7 * s, glassTop, 5.8 * s, height * 0.42, 2 * s);
    ctx.restore();

    if (isFront) {
      ctx.fillStyle = css(night > 0.3 ? p.lamp : p.white);
      ctx.beginPath();
      ctx.ellipse(right - 5 * s, top + height * 0.76, 4.4 * s, 2 * s, 0.5, 0, TAU);
      ctx.fill();
    }
    if (isRear) {
      ctx.fillStyle = `rgba(255, 120, 96, ${0.35 + lit * 0.65})`;
      ctx.beginPath();
      ctx.ellipse(left + 5 * s, top + height * 0.76, 3.4 * s, 1.8 * s, -0.5, 0, TAU);
      ctx.fill();
    }
  }
}
