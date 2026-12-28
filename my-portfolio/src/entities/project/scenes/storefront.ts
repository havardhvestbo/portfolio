import { approach, clamp, DEEP, FIELD, fillDisc, fillShape, INK, mix, RED, SEA, smooth, SUN, type Scene } from "./scene";

type Point = readonly [number, number];
type Faces = { top: string; left: string; right: string };

const HALF = 104;
const PRODUCTS = [
  { x: -78, y: -30, color: RED, h: 26 },
  { x: -18, y: -30, color: SUN, h: 38 },
  { x: 42, y: -30, color: SEA, h: 22 },
  { x: -78, y: 34, color: FIELD, h: 32 },
  { x: -18, y: 34, color: INK, h: 24 },
  { x: 42, y: 34, color: RED, h: 34 },
];

const project = (x: number, y: number, z: number): Point => [(x - y) * 0.866, (x + y) * 0.5 - z];

function block(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, d: number, h: number, z: number, faces: Faces) {
  fillShape(ctx, [project(x, y + d, z + h), project(x + w, y + d, z + h), project(x + w, y + d, z), project(x, y + d, z)], faces.left);
  fillShape(ctx, [project(x + w, y, z + h), project(x + w, y + d, z + h), project(x + w, y + d, z), project(x + w, y, z)], faces.right);
  fillShape(ctx, [project(x, y, z + h), project(x + w, y, z + h), project(x + w, y + d, z + h), project(x, y + d, z + h)], faces.top);
}

const shade = (hex: string, amount: number) => {
  const value = parseInt(hex.slice(1), 16);
  const channel = (shift: number) => Math.round(((value >> shift) & 255) * (1 - amount));
  return `rgb(${channel(16)}, ${channel(8)}, ${channel(0)})`;
};
const facesOf = (hex: string): Faces => ({ top: hex, left: shade(hex, 0.16), right: shade(hex, 0.3) });

/** Webshop: pull the shop apart and watch an order go through the API to the server and back. */
export function storefrontScene(): Scene {
  let open = true;
  let gap = 60;
  let product = 1;
  let order = 0;
  let hop = 0;
  let glow = [0, 0, 0];

  const placeOrder = () => {
    product = (product + 1 + Math.floor(Math.random() * (PRODUCTS.length - 1))) % PRODUCTS.length;
    order = 0;
    hop = 1;
  };

  return {
    draw(ctx, view) {
      const { dt, time } = view;
      gap = approach(gap, open ? 96 : 40, 5, dt);
      hop = approach(hop, 0, 3.4, dt);
      order += dt * 1.05;
      if (order > 5) placeOrder();

      ctx.fillStyle = "#dcebee";
      ctx.fillRect(view.left, view.top, view.right - view.left, view.bottom - view.top);
      ctx.strokeStyle = "#cbdfe4";
      ctx.lineWidth = 2;
      for (let i = -9; i <= 9; i += 1) {
        const [ax, ay] = project(i * 60, -640, -140);
        const [bx, by] = project(i * 60, 640, -140);
        const [cx, cy] = project(-640, i * 60, -140);
        const [dx, dy] = project(640, i * 60, -140);
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.moveTo(cx, cy);
        ctx.lineTo(dx, dy);
        ctx.stroke();
      }

      ctx.save();
      ctx.translate(0, 12 + Math.sin(time * 0.8) * 4);
      const levels = [-gap, 0, gap];
      const chosen = PRODUCTS[product];
      const stops = [
        { x: chosen.x + 18, y: chosen.y + 18, z: levels[2] },
        { x: 0, y: 0, z: levels[1] + 30 },
        { x: 46, y: 6, z: levels[0] + 62 },
        { x: 0, y: 0, z: levels[1] + 30 },
        { x: chosen.x + 18, y: chosen.y + 18, z: levels[2] },
      ];
      const leg = Math.min(3, Math.floor(order));
      const along = smooth(clamp((order - leg) * 1.35));
      const at = {
        x: mix(stops[leg].x, stops[leg + 1].x, along),
        y: mix(stops[leg].y, stops[leg + 1].y, along),
        z: mix(stops[leg].z, stops[leg + 1].z, along),
      };
      const near = [leg === 1 && along > 0.9, (leg === 0 || leg === 2) && along > 0.9, leg === 3 && along > 0.9];
      glow = glow.map((value, index) => approach(value, near[index] ? 1 : 0, near[index] ? 14 : 2.6, dt));

      const guides = (level: number) => {
        ctx.strokeStyle = "rgba(18, 52, 59, 0.42)";
        ctx.lineWidth = 2;
        ctx.setLineDash([2, 7]);
        ctx.lineCap = "round";
        for (const [x, y] of [
          [HALF, HALF],
          [-HALF, HALF],
          [HALF, -HALF],
        ]) {
          const [ax, ay] = project(x, y, levels[level]);
          const [bx, by] = project(x, y, levels[level + 1] - 12);
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.stroke();
        }
        ctx.setLineDash([]);
      };
      const parcel = (from: number, to: number) => {
        if (order > 4 || at.z < from || at.z >= to) return;
        const [x, y] = project(at.x, at.y, at.z);
        ctx.fillStyle = "rgba(226, 65, 42, 0.22)";
        ctx.beginPath();
        ctx.arc(x, y, 19 + Math.sin(time * 12) * 2, 0, Math.PI * 2);
        ctx.fill();
        fillDisc(ctx, x, y, 10, RED);
        fillDisc(ctx, x, y, 4, SUN);
      };

      block(ctx, -HALF, -HALF, HALF * 2, HALF * 2, 12, levels[0] - 12, facesOf("#1a464f"));
      for (let rack = 0; rack < 3; rack += 1) {
        const x = -84 + rack * 62;
        block(ctx, x, -74, 42, 146, 56, levels[0], facesOf(DEEP));
        for (let light = 0; light < 8; light += 1) {
          const [lx, ly] = project(x + 42, -60 + light * 17, levels[0] + 38 - (light % 2) * 17);
          const on = Math.sin(time * (3 + rack) + light * 2.1) > -0.2;
          fillDisc(ctx, lx, ly, 2.8 + glow[0] * 1.4, on || glow[0] > 0.3 ? "#6fd39a" : "#29545d");
        }
      }
      parcel(-1e4, levels[1] - 6);
      guides(0);

      block(ctx, -HALF, -HALF, HALF * 2, HALF * 2, 12, levels[1] - 12, facesOf(SEA));
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.35 + glow[1] * 0.6})`;
      ctx.lineWidth = 4;
      for (const line of [-70, -46, 46, 70]) {
        const [ax, ay] = project(line, -88, levels[1]);
        const [bx, by] = project(line, 88, levels[1]);
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();
      }
      block(ctx, -28, -28, 56, 56, 26 + glow[1] * 8, levels[1], facesOf(SUN));
      parcel(levels[1] - 6, levels[2] - 6);
      guides(1);

      block(ctx, -HALF, -HALF, HALF * 2, HALF * 2, 12, levels[2] - 12, { top: "#ffffff", left: "#c9dade", right: "#b2c8cd" });
      block(ctx, -HALF, -HALF, HALF * 2, 34, 2, levels[2], facesOf(INK));
      for (let dot = 0; dot < 3; dot += 1) {
        const [x, y] = project(-88 + dot * 14, -87, levels[2] + 2);
        fillDisc(ctx, x, y, 3.6, [RED, SUN, FIELD][dot]);
      }
      PRODUCTS.forEach((item, index) => {
        const lift = index === product ? Math.sin(clamp(1 - hop) * Math.PI) * 24 + glow[2] * 6 : 0;
        block(ctx, item.x - 8, item.y - 10, 52, 54, 1.5, levels[2], { top: index === product ? "#ffe9b0" : "#e6eff1", left: "#d5e2e5", right: "#d5e2e5" });
        block(ctx, item.x + 4, item.y + 4, 28, 28, item.h, levels[2] + 1.5 + lift, facesOf(item.color));
      });
      parcel(levels[2] - 6, 1e4);
      ctx.restore();
    },
    press() {
      open = !open;
      placeOrder();
    },
    act() {
      open = !open;
      placeOrder();
    },
  };
}
