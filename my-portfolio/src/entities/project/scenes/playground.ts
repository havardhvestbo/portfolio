import { approach, clamp, DEEP, fillBox, fillDisc, INK, pick, SUN, WHITE, type Scene, type View } from "./scene";

const GRAVITY = 1150;
const RADIUS = 18;
const FLIGHT = 0.78;
const GROUND = 172;

type Ledge = { x: number; y: number; w: number; dip: number };
type Star = { x: number; y: number; hidden: number };
type Spark = { x: number; y: number; vx: number; vy: number; life: number };

/** Movemento: a ball with real gravity. Click where you want it to go. */
export function playgroundScene(): Scene {
  const ledges: Ledge[] = [
    { x: -268, y: 52, w: 158, dip: 0 },
    { x: -62, y: -30, w: 136, dip: 0 },
    { x: 132, y: 66, w: 132, dip: 0 },
    { x: 294, y: -48, w: 132, dip: 0 },
  ];
  const stars: Star[] = [
    { x: -268, y: -34, hidden: 0 },
    { x: -62, y: -122, hidden: 0 },
    { x: 34, y: 108, hidden: 0 },
    { x: 132, y: -20, hidden: 0 },
    { x: 294, y: -132, hidden: 0 },
  ];
  const ball = { x: -268, y: 20, vx: 0, vy: 0, squash: 0, spin: 0 };
  let sparks: Spark[] = [];
  let resting = 0;
  let patience = 1.1;

  const launch = (x: number, y: number) => {
    ball.vx = (x - ball.x) / FLIGHT;
    ball.vy = (y - ball.y - 0.5 * GRAVITY * FLIGHT * FLIGHT) / FLIGHT;
    ball.squash = -0.34;
    resting = 0;
  };

  const land = (surface: number, hard: number) => {
    ball.y = surface - RADIUS;
    ball.vy = hard > 130 ? -hard * 0.52 : 0;
    ball.vx *= 0.8;
    ball.squash = clamp(hard / 900) * 0.6;
  };

  const step = (dt: number, view: View) => {
    ball.vy += GRAVITY * dt;
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    ball.spin += (ball.vx * dt) / RADIUS;

    const edge = Math.max(360, view.right) - RADIUS;
    if (Math.abs(ball.x) > edge) {
      ball.x = Math.sign(ball.x) * edge;
      ball.vx *= -0.7;
    }
    if (ball.vy > 0) {
      for (const ledge of ledges) {
        const above = ball.y + RADIUS - ball.vy * dt <= ledge.y + 6;
        if (above && ball.y + RADIUS >= ledge.y && Math.abs(ball.x - ledge.x) < ledge.w / 2 + 6) {
          ledge.dip = clamp(ball.vy / 900) * 16;
          land(ledge.y, ball.vy);
        }
      }
      if (ball.y + RADIUS >= GROUND) land(GROUND, ball.vy);
    }

    for (const star of stars) {
      if (star.hidden > 0 || Math.hypot(star.x - ball.x, star.y - ball.y) > RADIUS + 17) continue;
      star.hidden = 3.2;
      for (let i = 0; i < 14; i += 1) {
        const angle = (i / 14) * Math.PI * 2;
        const speed = 90 + Math.random() * 130;
        sparks.push({ x: star.x, y: star.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 60, life: 1 });
      }
    }
  };

  const drawStar = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, turn: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.fillStyle = SUN;
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const reach = i % 2 ? size * 0.48 : size;
      const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
      ctx.lineTo(Math.cos(angle) * reach, Math.sin(angle) * reach);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  return {
    draw(ctx, view) {
      const { dt, time } = view;
      for (let i = 0; i < 4; i += 1) step(dt / 4, view);
      ball.squash = approach(ball.squash, 0, 9, dt);

      resting = Math.abs(ball.vx) + Math.abs(ball.vy) < 60 ? resting + dt : 0;
      if (resting > patience) {
        const target = pick(stars.filter((star) => star.hidden <= 0 && Math.abs(star.x - ball.x) > 40));
        if (target) launch(target.x, target.y);
        patience = 0.7;
      }

      const sky = ctx.createLinearGradient(0, view.top, 0, GROUND);
      sky.addColorStop(0, "#2c3f86");
      sky.addColorStop(0.55, "#9077b0");
      sky.addColorStop(1, "#f4ab8e");
      ctx.fillStyle = sky;
      ctx.fillRect(view.left, view.top, view.right - view.left, view.bottom - view.top);
      fillDisc(ctx, 176, 128, 92, "#ffd592");
      ctx.fillStyle = "#6d6197";
      ctx.beginPath();
      ctx.moveTo(view.left, GROUND);
      for (let x = view.left; x <= view.right + 20; x += 20) ctx.lineTo(x, 128 - Math.abs(Math.sin(x * 0.0085 + 0.6)) * 62 - Math.sin(x * 0.031) * 9);
      ctx.lineTo(view.right, GROUND);
      ctx.fill();
      ctx.fillStyle = INK;
      ctx.fillRect(view.left, GROUND, view.right - view.left, view.bottom - GROUND);

      if (view.pointer && view.pointer.y < GROUND) {
        const vx = (view.pointer.x - ball.x) / FLIGHT;
        const vy = (view.pointer.y - ball.y - 0.5 * GRAVITY * FLIGHT * FLIGHT) / FLIGHT;
        for (let i = 1; i <= 11; i += 1) {
          const t = (i / 11) * FLIGHT;
          fillDisc(ctx, ball.x + vx * t, ball.y + vy * t + 0.5 * GRAVITY * t * t, 3.4, `rgba(255, 255, 255, ${0.25 + i * 0.06})`);
        }
      }

      for (const ledge of ledges) {
        ledge.dip = approach(ledge.dip, 0, 8, dt);
        fillBox(ctx, ledge.x - ledge.w / 2, ledge.y + ledge.dip, ledge.w, 24, 12, DEEP);
        fillBox(ctx, ledge.x - ledge.w / 2, ledge.y + ledge.dip, ledge.w, 9, [9, 9, 3, 3], "#7fb98a");
      }

      stars.forEach((star, index) => {
        star.hidden = Math.max(0, star.hidden - dt);
        const size = 15 * clamp((0.35 - star.hidden) / 0.35);
        if (size > 0) drawStar(ctx, star.x, star.y + Math.sin(time * 2 + index) * 4, size, Math.sin(time * 1.4 + index) * 0.3);
      });

      sparks = sparks.filter((spark) => {
        spark.life -= dt * 1.7;
        spark.vy += 420 * dt;
        spark.x += spark.vx * dt;
        spark.y += spark.vy * dt;
        if (spark.life > 0) fillDisc(ctx, spark.x, spark.y, 4 * spark.life, SUN);
        return spark.life > 0;
      });

      const speed = Math.hypot(ball.vx, ball.vy);
      const stretch = clamp(speed / 1500) * 0.32;
      ctx.save();
      ctx.translate(ball.x, ball.y + ball.squash * RADIUS * 0.5);
      if (Math.abs(ball.squash) < 0.05 && speed > 80) {
        const angle = Math.atan2(ball.vy, ball.vx);
        ctx.rotate(angle);
        ctx.scale(1 + stretch, 1 - stretch * 0.6);
        ctx.rotate(-angle);
      } else {
        ctx.scale(1 + ball.squash * 0.7, 1 - ball.squash);
      }
      fillDisc(ctx, 0, 0, RADIUS, WHITE);
      ctx.rotate(ball.spin);
      ctx.fillStyle = "#e2412a";
      ctx.beginPath();
      ctx.arc(0, 0, RADIUS, -0.5, 0.5);
      ctx.arc(0, 0, RADIUS, Math.PI - 0.5, Math.PI + 0.5);
      ctx.fill();
      fillDisc(ctx, 0, 0, 5, WHITE);
      ctx.restore();
    },
    press(x, y) {
      launch(x, Math.min(y, GROUND - RADIUS));
      patience = 3;
    },
    act() {
      const target = pick(stars.filter((star) => star.hidden <= 0 && Math.abs(star.x - ball.x) > 40));
      if (target) launch(target.x, target.y);
      patience = 2;
    },
  };
}
