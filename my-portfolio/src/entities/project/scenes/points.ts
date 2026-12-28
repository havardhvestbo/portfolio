import { approach, clamp, fillBox, fillDisc, INK, MIST, mix, RED, SKY, smooth, STEEL, SUN, type Scene, type View } from "./scene";

const LANES = [-108, 0, 108];
const CROSSING = 118;
const CRUISE = 92;
const GREEN = "#6fd39a";

type Crossing = { x: number; from: number; to: number; open: boolean; turn: number; pulse: number };
type Move = { x: number; from: number; to: number };
type Train = { x: number; lane: number; origin: number; moves: Move[]; speed: number; length: number; color: string };

/** Bane NOR: trains that pick their way through a set of points, and wait when the line ahead is taken. */
export function pointsScene(): Scene {
  const crossings: Crossing[] = [
    { x: -262, from: 0, to: 1, open: true, turn: 1, pulse: 0 },
    { x: -96, from: 1, to: 2, open: false, turn: 0, pulse: 0 },
    { x: 52, from: 2, to: 1, open: true, turn: 1, pulse: 0 },
    { x: 206, from: 1, to: 0, open: true, turn: 1, pulse: 0 },
  ];
  const trains: Train[] = [
    { x: -40, lane: 0, origin: 0, moves: [], speed: CRUISE, length: 128, color: RED },
    { x: -190, lane: 1, origin: 1, moves: [], speed: CRUISE, length: 104, color: SUN },
    { x: 170, lane: 2, origin: 2, moves: [], speed: CRUISE, length: 128, color: MIST },
    { x: -330, lane: 2, origin: 2, moves: [], speed: CRUISE, length: 104, color: SKY },
  ];
  let next = 1;
  let untilNextSwitch = 3;

  const heightAt = (train: Train, x: number) => {
    for (let i = train.moves.length - 1; i >= 0; i -= 1) {
      const move = train.moves[i];
      if (x >= move.x) return mix(LANES[move.from], LANES[move.to], smooth(clamp((x - move.x) / CROSSING)));
    }
    return LANES[train.origin];
  };

  const isClear = (crossing: Crossing, self?: Train) =>
    trains.every((train) => train === self || train.lane !== crossing.to || train.x < crossing.x - 120 || train.x - train.length > crossing.x + CROSSING + 30);

  const flip = (crossing: Crossing) => {
    crossing.open = !crossing.open;
    crossing.pulse = 1;
  };

  const drive = (train: Train, view: View) => {
    let target = CRUISE;
    for (const other of trains) {
      if (other === train || other.lane !== train.lane) continue;
      const gap = other.x - other.length - train.x;
      if (gap > -20 && gap < 90) target = Math.min(target, clamp((gap - 26) * 2.2, 0, CRUISE));
    }
    const ahead = crossings.find((crossing) => crossing.open && crossing.from === train.lane && train.x <= crossing.x && crossing.x - train.x < 60);
    if (ahead && !isClear(ahead, train)) target = Math.min(target, clamp((ahead.x - 16 - train.x) * 2.2, 0, CRUISE));

    train.speed = approach(train.speed, target, 5, view.dt);
    const from = train.x;
    train.x += train.speed * view.dt;
    // Set too late for the train to stop, the points stay locked and it carries on along its own track.
    if (ahead && from <= ahead.x && train.x > ahead.x && isClear(ahead, train)) {
      train.moves.push({ x: ahead.x, from: ahead.from, to: ahead.to });
      train.lane = ahead.to;
    }

    if (train.x - train.length > view.right + 30) {
      const entry = view.left - 30;
      const taken = trains.some((other) => other !== train && other.lane === train.lane && other.x - other.length < entry + 60);
      if (!taken) {
        train.x = entry;
        train.origin = train.lane;
        train.moves = [];
      }
    }
  };

  const drawTrain = (ctx: CanvasRenderingContext2D, train: Train) => {
    const trace = () => {
      ctx.beginPath();
      for (let x = train.x - train.length; x <= train.x; x += 6) ctx.lineTo(x, heightAt(train, x));
    };
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = train.color;
    ctx.lineWidth = 27;
    trace();
    ctx.stroke();
    ctx.lineCap = "butt";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 9;
    ctx.setLineDash([13, 7]);
    trace();
    ctx.stroke();
    ctx.setLineDash([]);
  };

  return {
    draw(ctx, view) {
      untilNextSwitch -= view.dt;
      if (untilNextSwitch < 0) {
        flip(crossings[(next += 1) % crossings.length]);
        untilNextSwitch = 3.4;
      }
      for (const train of trains) drive(train, view);

      ctx.fillStyle = "#123c46";
      ctx.fillRect(view.left, view.top, view.right - view.left, view.bottom - view.top);

      for (const [x, y, w] of [
        [-372, -54, 118],
        [-24, -54, 170],
        [252, 54, 128],
        [-250, 54, 96],
      ]) {
        fillBox(ctx, x, y - 13, w, 26, 13, "#1c505b");
        for (let person = 0; person < 4; person += 1) fillDisc(ctx, x + 18 + person * (w / 4.6), y + Math.sin(view.time * 1.6 + person * 2 + x) * 1.6, 3.4, "#8fb7bd");
      }

      ctx.lineCap = "round";
      ctx.lineWidth = 7;
      ctx.strokeStyle = STEEL;
      for (const lane of LANES) {
        ctx.beginPath();
        ctx.moveTo(view.left, lane);
        ctx.lineTo(view.right, lane);
        ctx.stroke();
      }
      for (const crossing of crossings) {
        ctx.strokeStyle = crossing.open ? SUN : STEEL;
        ctx.beginPath();
        for (let i = 0; i <= 16; i += 1) ctx.lineTo(crossing.x + (CROSSING * i) / 16, mix(LANES[crossing.from], LANES[crossing.to], smooth(i / 16)));
        ctx.stroke();
      }

      for (const train of trains) drawTrain(ctx, train);

      for (const crossing of crossings) {
        crossing.turn = approach(crossing.turn, crossing.open ? 1 : 0, 9, view.dt);
        crossing.pulse = approach(crossing.pulse, 0, 2.4, view.dt);
        const y = LANES[crossing.from];
        const hovered = view.pointer && Math.hypot(view.pointer.x - crossing.x, view.pointer.y - y) < 46;
        ctx.strokeStyle = `rgba(255, 206, 79, ${crossing.pulse})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(crossing.x, y, 20 + (1 - crossing.pulse) * 34, 0, Math.PI * 2);
        ctx.stroke();

        fillDisc(ctx, crossing.x, y, hovered ? 22 : 19, MIST);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 6;
        const angle = crossing.turn * 0.86 * Math.sign(crossing.to - crossing.from);
        ctx.beginPath();
        ctx.moveTo(crossing.x - Math.cos(angle) * 9, y - Math.sin(angle) * 9);
        ctx.lineTo(crossing.x + Math.cos(angle) * 9, y + Math.sin(angle) * 9);
        ctx.stroke();

        const go = !crossing.open || isClear(crossing);
        const lampX = crossing.x - 34;
        const lampY = y - 27;
        fillBox(ctx, lampX - 7, lampY - 7, 14, 14, 4, INK);
        fillDisc(ctx, lampX, lampY, 4.2, go ? GREEN : RED);
      }
    },
    press(x, y) {
      const nearest = crossings.reduce((best, crossing) =>
        Math.hypot(crossing.x - x, LANES[crossing.from] - y) < Math.hypot(best.x - x, LANES[best.from] - y) ? crossing : best,
      );
      flip(nearest);
      untilNextSwitch = 5;
    },
    act() {
      flip(crossings[(next += 1) % crossings.length]);
      untilNextSwitch = 5;
    },
  };
}
