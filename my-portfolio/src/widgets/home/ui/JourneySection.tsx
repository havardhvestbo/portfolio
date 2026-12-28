"use client";

import { useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import type { JourneyStop } from "@/entities/portfolio/lib/journey";
import { formatPeriod } from "@/entities/portfolio/lib/period";
import { blend, css, type Rgb } from "@/shared/lib/landscape/palette";
import { MOUNTAINS, NEIGHBOURS, NORWAY, PLACES } from "@/widgets/home/lib/norway";
import { planRoute, pointAt, type Route } from "@/widgets/home/lib/route";
import styles from "./JourneySection.module.css";

const DAY: Record<string, Rgb> = { sea: [143, 198, 220], land: [242, 246, 234], ink: [18, 52, 59], rock: [198, 214, 205], shade: [168, 190, 184], line: [226, 65, 42] };
const NIGHT: Record<string, Rgb> = { sea: [10, 38, 50], land: [26, 70, 80], ink: [230, 241, 241], rock: [44, 94, 104], shade: [36, 80, 90], line: [255, 106, 79] };

const SHEET_SCALE = 2;
const SHEET = { x: -40, y: -40, w: 800, h: 900 };
const OVERVIEW = { x: 318, y: 446, height: 760 };
const TRAIN_LENGTH = 62;
/** Space around the route, and beside it for the place names, when it has to fit a narrow screen. */
const MARGIN = 28;
const LABEL_WIDTH = 86;
const LABEL_HEIGHT = 28;
/** How far from a stop to look, in map units, when deciding where its label fits. */
const NEARBY = 16;

/** Puts the map point x, y at atX, atY on the screen. */
type Framing = { zoom: number; x: number; y: number; atX: number; atY: number };

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const mix = (from: number, to: number, t: number) => from + (to - from) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Lighter water towards the coast, like the depth lines on a sea chart. Drawn once and reused. */
function drawShallows(coasts: Path2D[]) {
  const sheet = document.createElement("canvas");
  sheet.width = SHEET.w * SHEET_SCALE;
  sheet.height = SHEET.h * SHEET_SCALE;
  const ctx = sheet.getContext("2d");
  if (!ctx) return sheet;
  ctx.scale(SHEET_SCALE, SHEET_SCALE);
  ctx.translate(-SHEET.x, -SHEET.y);
  ctx.lineJoin = "round";
  ctx.strokeStyle = "rgba(196, 236, 246, 0.24)";
  for (const width of [62, 38, 17]) {
    ctx.lineWidth = width;
    const ring = new Path2D();
    for (const coast of coasts) ring.addPath(coast);
    ctx.stroke(ring);
  }
  return sheet;
}

function drawLine(ctx: CanvasRenderingContext2D, route: Route, from: number, to: number) {
  const start = pointAt(route, from);
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  for (const point of route.points) if (point.at > from && point.at < to) ctx.lineTo(point.x, point.y);
  const end = pointAt(route, to);
  ctx.lineTo(end.x, end.y);
  ctx.stroke();
}

export function JourneySection({ stops }: { stops: JourneyStop[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const { route, stations, distances } = useMemo(() => {
    const drawn = stops.filter((stop) => stop.place in PLACES);
    const planned = drawn.length > 1 ? planRoute(drawn.map((stop) => PLACES[stop.place])) : null;
    // How far the train has come at each step. At a stop the map cannot show, it waits at the one before.
    const reached = [0];
    for (const stop of stops) reached.push(planned?.stops[drawn.indexOf(stop)] ?? reached[reached.length - 1]);
    reached.push(planned?.length ?? 0);
    return { route: planned, stations: [...new Set(drawn.map((stop) => stop.place))], distances: reached };
  }, [stops]);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!section || !canvas || !ctx || !route) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const norway = new Path2D(NORWAY);
    const neighbours = new Path2D(NEIGHBOURS);
    const shallows = drawShallows([norway, neighbours]);
    const steps = [...section.querySelectorAll<HTMLElement>("[data-step]")];
    const labels = [...section.querySelectorAll<HTMLElement>("[data-place]")];
    const visits = stops.filter((stop) => stop.place in PLACES).map((stop) => stop.place);
    const firstVisit = stations.map((place) => route.stops[visits.indexOf(place)]);
    const platformEnd = stations.map((place) => route.platforms[visits.indexOf(place)].x2);
    // Labels go to the right of their stop. If the track leaves that way too, they move above or below it.
    const labelShift = stations.map((place, index) => {
      const calls = route.stops.filter((_, visit) => visits[visit] === place);
      const beside = calls.flatMap((at) => [pointAt(route, at - NEARBY), pointAt(route, at + NEARBY)]).filter(({ x }) => x > platformEnd[index] + 2);
      const slope = beside.reduce((sum, { y }) => sum + y - PLACES[place].y, 0);
      return -50 - Math.sign(slope) * 85;
    });
    const xs = route.points.map((point) => point.x);
    const ys = route.points.map((point) => point.y);
    const bounds = { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
    let w = 0;
    let h = 0;
    let wide = true;
    let opening: Framing;
    let closing: Framing;
    let dpr = 1;
    let request = 0;
    let last = 0;
    let time = 0;
    let shown = -1;

    const frameRoute = (top: number, bottom: number): Framing => {
      const zoom = Math.min((w - 2 * MARGIN - LABEL_WIDTH) / (bounds.right - bounds.left), (bottom - top - 2 * MARGIN - LABEL_HEIGHT) / (bounds.bottom - bounds.top));
      const width = (bounds.right - bounds.left) * zoom + LABEL_WIDTH;
      return { zoom, x: bounds.left, y: (bounds.top + bounds.bottom) / 2, atX: (w - width) / 2, atY: (top + bottom - LABEL_HEIGHT) / 2 };
    };

    const measure = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      wide = w > 900 || w > h;
      if (wide) {
        opening = closing = { zoom: h / OVERVIEW.height, x: OVERVIEW.x, y: OVERVIEW.y, atX: w * 0.68, atY: h * 0.52 };
      } else {
        // The text is on top of the map here, so the route goes below the heading and above the last sign.
        const [first, last] = [steps[0], steps[steps.length - 1]];
        const heading = first.lastElementChild as HTMLElement;
        const sign = last.lastElementChild as HTMLElement;
        const header = parseFloat(getComputedStyle(section).getPropertyValue("--header"));
        opening = frameRoute(heading.offsetTop + heading.offsetHeight, h);
        closing = frameRoute(header, h - (last.offsetTop + last.offsetHeight - sign.offsetTop));
      }
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };

    /** Which step is in the middle of the window, as a fraction between two of them. */
    const readStep = () => {
      const middle = window.innerHeight * (wide ? 0.5 : 0.62);
      const centres = steps.map((step) => {
        const { top, height } = step.getBoundingClientRect();
        return top + (wide ? height / 2 : height * 0.72);
      });
      const next = centres.findIndex((centre) => centre > middle);
      if (next === 0) return 0;
      if (next < 0) return steps.length - 1;
      return next - 1 + (middle - centres[next - 1]) / (centres[next] - centres[next - 1]);
    };

    const paint = (dt: number) => {
      time += dt;
      const target = readStep();
      shown = shown < 0 || still.matches ? target : target + (shown - target) * Math.exp(-7 * dt);
      const from = Math.min(steps.length - 2, Math.floor(shown));
      const travel = smooth(clamp((shown - from - 0.2) / 0.6));
      const distance = still.matches ? route.length : mix(distances[from], distances[from + 1], travel);
      const train = pointAt(route, distance);

      const overview = from === 0 ? opening : closing;
      const near = wide ? h / 330 : h / 420;
      const closeness = still.matches ? 0 : from === 0 ? travel : from === steps.length - 2 ? 1 - travel : 1;
      const passing = from > 0 && from < steps.length - 2 ? Math.sin(travel * Math.PI) * 0.3 : 0;
      const zoom = mix(overview.zoom, near, closeness) * (1 - passing);
      const originX = mix(overview.atX, w * (wide ? 0.68 : 0.5), closeness) - mix(overview.x, train.x, closeness) * zoom;
      const originY = mix(overview.atY, h * (wide ? 0.52 : 0.33), closeness) - mix(overview.y, train.y, closeness) * zoom;

      const night = clamp(parseFloat(getComputedStyle(canvas).getPropertyValue("--night")) || 0);
      const tone = (key: string) => blend(DAY[key], NIGHT[key], night);
      const px = 1 / zoom;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = css(tone("sea"));
      ctx.fillRect(0, 0, w, h);
      ctx.setTransform(dpr * zoom, 0, 0, dpr * zoom, dpr * originX, dpr * originY);
      ctx.globalAlpha = 1 - night * 0.8;
      ctx.drawImage(shallows, SHEET.x, SHEET.y, SHEET.w, SHEET.h);
      ctx.globalAlpha = 1;
      ctx.fillStyle = css(blend(tone("land"), tone("sea"), 0.5));
      ctx.fill(neighbours);
      ctx.fillStyle = css(tone("land"));
      ctx.fill(norway);

      for (const { x, y, size } of MOUNTAINS) {
        ctx.fillStyle = css(tone("rock"));
        ctx.beginPath();
        ctx.moveTo(x - size, y);
        ctx.lineTo(x, y - size * 1.2);
        ctx.lineTo(x + size, y);
        ctx.fill();
        ctx.fillStyle = css(tone("shade"));
        ctx.beginPath();
        ctx.moveTo(x, y - size * 1.2);
        ctx.lineTo(x + size, y);
        ctx.lineTo(x + size * 0.18, y);
        ctx.lineTo(x - size * 0.16, y - size * 0.55);
        ctx.fill();
      }

      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = css(tone("ink"), 0.34);
      ctx.lineWidth = 3 * px;
      ctx.setLineDash([0.1 * px, 9 * px]);
      drawLine(ctx, route, distance, route.length);
      ctx.setLineDash([]);
      const weight = mix(7, 10, closeness) * px;
      ctx.strokeStyle = css(tone("land"));
      ctx.lineWidth = weight + 5 * px;
      drawLine(ctx, route, 0, distance);
      ctx.strokeStyle = css(tone("line"));
      ctx.lineWidth = weight;
      drawLine(ctx, route, 0, distance);

      const drawnPlatforms = new Set<string>();
      for (const { x1, x2, y } of route.platforms) {
        const key = `${x1} ${y}`;
        if (drawnPlatforms.has(key)) continue;
        drawnPlatforms.add(key);
        const beside = Math.hypot(train.x - (x1 + x2) / 2, train.y - y) < 16;
        if (beside) {
          const ripple = (time * 0.55) % 1;
          ctx.strokeStyle = css(tone("line"), (1 - ripple) * 0.7);
          ctx.lineWidth = 3 * px;
          ctx.beginPath();
          ctx.arc((x1 + x2) / 2, y, (14 + ripple * 46) * px, 0, Math.PI * 2);
          ctx.stroke();
        }
        for (const [color, width] of [
          [tone("ink"), 23],
          [tone("land"), 13],
        ] as const) {
          ctx.strokeStyle = css(color);
          ctx.lineWidth = width * px;
          ctx.beginPath();
          ctx.moveTo(x1, y);
          ctx.lineTo(x2 + 0.01, y);
          ctx.stroke();
        }
      }

      if (!still.matches) {
        const length = TRAIN_LENGTH * px * mix(0.6, 1, closeness);
        const nose = Math.max(distance, length);
        for (const [color, width] of [
          [tone("ink"), 25],
          [[255, 206, 79] as Rgb, 19],
        ] as const) {
          ctx.strokeStyle = css(color);
          ctx.lineWidth = width * px * mix(0.7, 1, closeness);
          drawLine(ctx, route, nose - length, nose);
        }
        ctx.lineCap = "butt";
        ctx.strokeStyle = css([18, 52, 59]);
        ctx.lineWidth = 7 * px * mix(0.7, 1, closeness);
        ctx.setLineDash([9 * px, 5 * px]);
        drawLine(ctx, route, nose - length, nose);
        ctx.setLineDash([]);
      }

      labels.forEach((label, index) => {
        const { y } = PLACES[stations[index]];
        const visited = still.matches || distance >= firstVisit[index] - 1 || closeness < 0.4;
        label.style.transform = `translate(${(platformEnd[index] * zoom + originX + 26).toFixed(1)}px, ${(y * zoom + originY).toFixed(1)}px) translateY(${labelShift[index]}%)`;
        label.style.opacity = visited ? "1" : "0.5";
      });
    };

    const tick = (now: number) => {
      paint(Math.min(0.05, (now - last) / 1000 || 0.016));
      last = now;
      request = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(request);
      request = 0;
    };

    measure();
    paint(0);
    const resize = new ResizeObserver(() => {
      measure();
      paint(0);
    });
    resize.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) stop();
      else if (!request) {
        last = performance.now();
        request = requestAnimationFrame(tick);
      }
    });
    visibility.observe(section);

    return () => {
      stop();
      resize.disconnect();
      visibility.disconnect();
    };
  }, [distances, route, stations, stops]);

  if (stops.length < 2) return null;

  return (
    <section ref={sectionRef} id="experience" data-surface="sea" className={styles.journey}>
      <div aria-hidden="true" className={styles.map}>
        <canvas ref={canvasRef} />
        {stations.map((place) => (
          <span key={place} data-place className={styles.place}>
            {place}
          </span>
        ))}
      </div>

      <div className={styles.steps}>
        <div data-step className={styles.intro}>
          <h2 className="display display-xl">
            From {stops[0].place} to {stops[stops.length - 1].place}
          </h2>
          <p>
            {stops.length} stops in {new Set(stops.map((stop) => stop.place)).size} places. Scroll to follow the line.
          </p>
        </div>
        <ol>
          {stops.map((stop) => (
            <li key={stop.id} data-step className={styles.stop}>
              <div className={styles.sign}>
                <p className={styles.period}>{formatPeriod(stop.period)}</p>
                <h3 className="display display-lg">{stop.place}</h3>
                <p className={styles.role}>{stop.title}</p>
                <p className={styles.organisation}>{stop.organisation}</p>
                <p className={styles.summary}>{stop.summary}</p>
              </div>
            </li>
          ))}
        </ol>
        <div data-step className={styles.outro}>
          <div className={styles.sign}>
            <p className="display display-md">That’s the short version.</p>
            <Link href="/cv" className="rail-link">
              Read the full CV
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
