import { approach, clamp, FIELD, fillBox, INK, MIST, mix, pick, RED, SEA, smooth, SUN, WHITE, type Scene } from "./scene";

const SHELVES = [-72, 42, 156];
const SLOTS = 5;
const FIRST_SLOT = -330;
const SLOT_WIDTH = 82;
const PHONE = { x: 238, y: -4, w: 158, h: 322 };
const COLORS = [RED, SUN, WHITE, SEA, FIELD, INK] as const;

type Item = { shelf: number; slot: number; w: number; h: number; color: string; state: "in" | "leaving" | "out" | "arriving"; t: number; synced: number };

/** Inventory app: take something off the shelf and the phone knows, then the gap is filled again. */
export function stockroomScene(): Scene {
  const items: Item[] = SHELVES.flatMap((_, shelf) =>
    Array.from({ length: SLOTS }, (_, slot) => ({
      shelf,
      slot,
      w: 50 + ((slot * 7 + shelf * 11) % 4) * 6,
      h: 48 + ((slot * 5 + shelf * 7) % 4) * 11,
      color: COLORS[(slot * 2 + shelf * 5) % COLORS.length],
      state: "in" as const,
      t: 0,
      synced: 1,
    })),
  );
  let untilNext = 1.6;

  const homeOf = (item: Item) => ({ x: FIRST_SLOT + item.slot * SLOT_WIDTH + SLOT_WIDTH / 2, y: SHELVES[item.shelf] });
  const cellOf = (item: Item) => ({ x: PHONE.x - 48 + item.slot * 24, y: PHONE.y - 62 + item.shelf * 62 });

  const take = (item: Item | undefined) => {
    if (item?.state !== "in") return;
    item.state = "leaving";
    item.t = 0;
  };

  const drawBox = (ctx: CanvasRenderingContext2D, item: Item, x: number, y: number, scale: number, tilt: number) => {
    ctx.save();
    ctx.translate(x, y - (item.h * scale) / 2);
    ctx.rotate(tilt);
    ctx.scale(scale, scale);
    fillBox(ctx, -item.w / 2, -item.h / 2, item.w, item.h, 5, item.color);
    fillBox(ctx, -item.w / 2, item.h / 2 - 9, item.w, 9, [0, 0, 5, 5], "rgba(12, 38, 44, 0.16)");
    fillBox(ctx, -7, -item.h / 2, 14, 17, 0, "rgba(12, 38, 44, 0.16)");
    fillBox(ctx, -item.w / 2 + 7, item.h / 2 - 22, 18, 8, 2, item.color === WHITE ? "#c9dade" : "rgba(255, 255, 255, 0.72)");
    ctx.restore();
  };

  return {
    draw(ctx, view) {
      const { dt, time } = view;
      untilNext -= dt;
      if (untilNext < 0) {
        take(pick(items.filter((item) => item.state === "in")));
        untilNext = 1.9;
      }

      ctx.fillStyle = "#a3d3e6";
      ctx.fillRect(view.left, view.top, view.right - view.left, view.bottom - view.top);
      ctx.fillStyle = "#8cc4da";
      ctx.fillRect(view.left, 176, view.right - view.left, view.bottom - 176);

      const rackRight = FIRST_SLOT + SLOTS * SLOT_WIDTH;
      for (const x of [FIRST_SLOT - 12, rackRight]) fillBox(ctx, x, view.top, 12, 178 - view.top, 0, INK);
      for (const shelf of SHELVES) {
        fillBox(ctx, FIRST_SLOT - 12, shelf, rackRight - FIRST_SLOT + 24, 13, 3, INK);
        fillBox(ctx, FIRST_SLOT, shelf + 13, rackRight - FIRST_SLOT, 7, 0, "rgba(18, 52, 59, 0.14)");
      }

      const hovered = view.pointer && items.find((item) => {
        const home = homeOf(item);
        return item.state === "in" && Math.abs(view.pointer!.x - home.x) < SLOT_WIDTH / 2 && view.pointer!.y < home.y && view.pointer!.y > home.y - 96;
      });

      for (const item of items) {
        const home = homeOf(item);
        if (item.state === "in") drawBox(ctx, item, home.x, home.y - (item === hovered ? 7 : 0), 1, item === hovered ? Math.sin(time * 9) * 0.03 : 0);
      }

      const { x, y, w, h } = PHONE;
      fillBox(ctx, x - w / 2 - 9, y - h / 2 - 9, w + 18, h + 18, 32, INK);
      fillBox(ctx, x - w / 2, y - h / 2, w, h, 24, MIST);
      fillBox(ctx, x - 22, y - h / 2 + 9, 44, 9, 4.5, INK);
      fillBox(ctx, x - w / 2 + 18, y - h / 2 + 36, 74, 11, 5.5, INK);
      fillBox(ctx, x - w / 2 + 18, y - h / 2 + 54, 46, 7, 3.5, "#b6ccd1");
      for (let shelf = 0; shelf < SHELVES.length; shelf += 1) fillBox(ctx, x - w / 2 + 12, y - 92 + shelf * 62, w - 24, 54, 13, WHITE);

      for (const item of items) {
        const present = item.state === "in" ? 1 : 0;
        item.synced = approach(item.synced, present, present ? 12 : 7, dt);
        const cell = cellOf(item);
        fillBox(ctx, cell.x - 9, cell.y - 9, 18, 18, 5, present ? "#dfeaec" : "#f7c9c0");
        const size = 18 * item.synced;
        if (size > 0.5) fillBox(ctx, cell.x - size / 2, cell.y - size / 2, size, size, 5 * item.synced, item.color === WHITE ? "#b6ccd1" : item.color);
      }
      const busy = items.some((item) => item.state !== "in");
      fillBox(ctx, x - w / 2 + 18, y + h / 2 - 50, w - 36, 32, 16, busy ? RED : INK);
      fillBox(ctx, x - 20, y + h / 2 - 37, 40, 6, 3, MIST);

      for (const item of items) {
        if (item.state === "in") continue;
        item.t += dt;
        const home = homeOf(item);
        if (item.state === "leaving") {
          const t = clamp(item.t / 0.75);
          const s = smooth(t);
          const cell = cellOf(item);
          drawBox(ctx, item, mix(home.x, cell.x, s), mix(home.y, cell.y + 9, s) - Math.sin(s * Math.PI) * 74, mix(1, 0.2, s), s * 0.9);
          if (t >= 1) Object.assign(item, { state: "out", t: 0 });
        } else if (item.state === "out") {
          if (item.t > 1.1) Object.assign(item, { state: "arriving", t: 0 });
        } else {
          const t = clamp(item.t / 0.95);
          const drop = t < 0.55 ? (t / 0.55) ** 2 : 1 - Math.abs(Math.sin(((t - 0.55) / 0.45) * Math.PI * 2)) * (1 - t) * 0.22;
          const top = item.shelf ? SHELVES[item.shelf - 1] + 13 + item.h : view.top;
          drawBox(ctx, item, home.x, mix(top, home.y, drop), item.shelf ? clamp(item.t * 7) : 1, 0);
          if (t >= 1) Object.assign(item, { state: "in", t: 0 });
        }
      }
    },
    press(px, py) {
      take(items.find((item) => Math.abs(homeOf(item).x - px) < SLOT_WIDTH / 2 && py < homeOf(item).y + 8 && py > homeOf(item).y - 104));
      untilNext = 3;
    },
    act() {
      take(pick(items.filter((item) => item.state === "in")));
      untilNext = 3;
    },
  };
}
