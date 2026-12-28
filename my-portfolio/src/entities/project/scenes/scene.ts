export type View = {
  /** Edges of the window in scene units. The centre is 0, 0 and at least 760 × 420 units are visible. */
  left: number;
  right: number;
  top: number;
  bottom: number;
  time: number;
  dt: number;
  pointer: { x: number; y: number } | null;
};

export type Scene = {
  draw: (ctx: CanvasRenderingContext2D, view: View) => void;
  /** Someone clicked or tapped at this point. */
  press: (x: number, y: number) => void;
  /** Someone used the button on the window. */
  act: () => void;
};

export type SceneFactory = () => Scene;

export const INK = "#12343b";
export const DEEP = "#0c262c";
export const MIST = "#eef5f6";
export const WHITE = "#ffffff";
export const STEEL = "#5f858c";
export const RED = "#e2412a";
export const SUN = "#ffce4f";
export const SKY = "#8fc6dc";
export const SEA = "#3f8ab3";
export const FIELD = "#7fa862";

const TAU = Math.PI * 2;

export const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
export const mix = (from: number, to: number, t: number) => from + (to - from) * t;
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const pick = <T>(items: readonly T[]) => items[Math.floor(Math.random() * items.length)];

export function fillBox(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number | number[], color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

export function fillDisc(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0, r), 0, TAU);
  ctx.fill();
}

export function fillShape(ctx: CanvasRenderingContext2D, points: readonly (readonly [number, number])[], color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  points.forEach(([x, y], index) => (index ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
}

/** Moves `value` towards `target` at a rate that does not depend on the frame rate. */
export function approach(value: number, target: number, speed: number, dt: number) {
  return target + (value - target) * Math.exp(-speed * dt);
}
