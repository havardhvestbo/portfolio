import { approach, clamp, DEEP, fillBox, fillDisc, INK, MIST, mix, RED, SEA, smooth, WHITE, type Scene } from "./scene";

const PHONES = [
  { x: -286, y: -124, color: RED },
  { x: -300, y: 6, color: SEA },
  { x: -286, y: 134, color: WHITE },
];
const COLUMNS = 6;
const ROWS = 8;
const STORE = { x: 282, y: 14, w: 142, h: 232 };

type Packet = { phone: number; t: number; slot: number; pace: number };

const slotAt = (slot: number) => ({
  x: STORE.x - STORE.w / 2 + 21 + (slot % COLUMNS) * 20,
  y: STORE.y + STORE.h / 2 - 25 - Math.floor(slot / COLUMNS) * 23,
});

/** Bachelor thesis: events leave the phones, are let through by the API, and settle in the database. */
export function pipelineScene(): Scene {
  let packets: Packet[] = [];
  const stored: (number | null)[] = Array.from({ length: COLUMNS * ROWS }, (_, slot) => (slot < 13 ? slot % 3 : null));
  const press = [0, 0, 0];
  let reserved = 13;
  let untilNext = 0.4;
  let unlocked = 0;
  let emptying = 0;

  const send = (phone: number, count: number) => {
    for (let i = 0; i < count; i += 1) {
      if (reserved >= stored.length) return;
      packets.push({ phone, t: -i * 0.16, slot: reserved, pace: 0.95 + Math.random() * 0.2 });
      reserved += 1;
    }
    press[phone] = 1;
  };

  const positionOf = ({ phone, t, slot }: Packet) => {
    const from = PHONES[phone];
    if (t < 1) {
      const s = smooth(clamp(t));
      const bend = 1 - s;
      return {
        x: bend ** 3 * (from.x + 38) + 3 * bend ** 2 * s * -150 + 3 * bend * s ** 2 * -130 + s ** 3 * -26,
        y: bend ** 3 * from.y + 3 * bend ** 2 * s * from.y + 3 * bend * s ** 2 * 0 + s ** 3 * 0,
      };
    }
    const home = slotAt(slot);
    if (t < 2) {
      const s = smooth(t - 1);
      return { x: mix(-26, home.x, s), y: mix(0, STORE.y - STORE.h / 2 - 34, s) - Math.sin(s * Math.PI) * 26 };
    }
    const fall = clamp(t - 2);
    const bounce = fall < 0.7 ? (fall / 0.7) ** 2 : 1 - Math.sin(((fall - 0.7) / 0.3) * Math.PI) * 0.06;
    return { x: home.x, y: mix(STORE.y - STORE.h / 2 - 34, home.y, bounce) };
  };

  return {
    draw(ctx, view) {
      const { time, dt } = view;
      untilNext -= dt;
      if (untilNext < 0 && !emptying) {
        send(Math.floor(Math.random() * 3), 1);
        untilNext = 0.55 + Math.random() * 0.5;
      }

      ctx.fillStyle = "#ffce4f";
      ctx.fillRect(view.left, view.top, view.right - view.left, view.bottom - view.top);
      fillDisc(ctx, 0, 0, 176 + Math.sin(time * 0.9) * 5, "#ffd86f");
      fillDisc(ctx, 0, 0, 112 + Math.sin(time * 0.9 + 1) * 4, "#ffe08a");

      ctx.strokeStyle = "rgba(18, 52, 59, 0.34)";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.setLineDash([1, 11]);
      ctx.lineDashOffset = -time * 22;
      for (const phone of PHONES) {
        ctx.beginPath();
        ctx.moveTo(phone.x + 38, phone.y);
        ctx.bezierCurveTo(-150, phone.y, -130, 0, -46, 0);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(46, 0);
      ctx.quadraticCurveTo(170, -150, STORE.x, STORE.y - STORE.h / 2 - 34);
      ctx.stroke();
      ctx.setLineDash([]);

      PHONES.forEach((phone, index) => {
        press[index] = approach(press[index], 0, 7, dt);
        const y = phone.y + Math.sin(time * 1.1 + index * 2) * 4;
        const squash = 1 - press[index] * 0.09;
        ctx.save();
        ctx.translate(phone.x, y);
        ctx.scale(squash, squash);
        fillBox(ctx, -33, -54, 66, 108, 14, INK);
        fillBox(ctx, -27, -48, 54, 96, 9, MIST);
        fillBox(ctx, -20, -39, 40, 24, 5, phone.color === WHITE ? "#c4d8dc" : phone.color);
        fillBox(ctx, -20, -8, 28, 5, 2.5, "#b9cfd3");
        fillBox(ctx, -20, 2, 36, 5, 2.5, "#b9cfd3");
        fillBox(ctx, -20, 17, 40, 20, 10, INK);
        fillBox(ctx, -9, 25, 18, 4, 2, MIST);
        ctx.restore();
      });

      const { x, y, w, h } = STORE;
      ctx.fillStyle = DEEP;
      ctx.beginPath();
      ctx.ellipse(x, y + h / 2, w / 2, 19, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(x - w / 2, y - h / 2, w, h);
      ctx.fillStyle = "#1c4650";
      ctx.beginPath();
      ctx.ellipse(x, y - h / 2, w / 2, 19, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(x, y - h / 2, w / 2 - 12, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      if (emptying) emptying += dt * 1.5;
      stored.forEach((phone, slot) => {
        if (phone === null) return;
        const home = slotAt(slot);
        const gone = emptying ? clamp(emptying - 0.4 - (slot % COLUMNS) * 0.05 - Math.floor(slot / COLUMNS) * 0.06) : 0;
        if (gone < 1) fillDisc(ctx, home.x, home.y, 7.6 * (1 - gone), PHONES[phone].color);
      });
      if (emptying > 2) {
        stored.fill(null);
        reserved = 0;
        emptying = 0;
      }

      let arriving = false;
      packets = packets.filter((packet) => {
        packet.t += dt * packet.pace;
        if (packet.t < 0) return true;
        if (packet.t >= 3) {
          stored[packet.slot] = packet.phone;
          if (packet.slot === stored.length - 1) emptying = 0.01;
          return false;
        }
        if (packet.t > 0.8 && packet.t < 1.2) arriving = true;
        const at = positionOf(packet);
        if (packet.t >= 1) fillDisc(ctx, at.x, at.y, 11.5, INK);
        fillDisc(ctx, at.x, at.y, 7.6, PHONES[packet.phone].color);
        return true;
      });

      unlocked = approach(unlocked, arriving ? 1 : 0, 9, dt);
      fillBox(ctx, -46, -46, 92, 92, 26, INK);
      ctx.strokeStyle = MIST;
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.save();
      ctx.translate(12, -4);
      ctx.rotate(unlocked * 0.62);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -10);
      ctx.arc(-12, -10, 12, 0, Math.PI, true);
      ctx.lineTo(-24, mix(0, -6, unlocked));
      ctx.stroke();
      ctx.restore();
      fillBox(ctx, -20, -3, 40, 29, 7, "#ffce4f");
      fillBox(ctx, -3, 6, 6, 12, 3, INK);
    },
    press(px, py) {
      const nearest = PHONES.reduce((best, phone, index) => (Math.hypot(phone.x - px, phone.y - py) < Math.hypot(PHONES[best].x - px, PHONES[best].y - py) ? index : best), 0);
      send(nearest, 4);
    },
    act() {
      PHONES.forEach((_, index) => send(index, 3));
    },
  };
}
