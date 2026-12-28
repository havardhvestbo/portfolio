"use client";

import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import { clamp, paintCoastFar, paintCoastNear, type Frame, type Light } from "@/shared/lib/landscape/coast";
import { CAR_GAP, CAR_LENGTH } from "@/shared/lib/landscape/props";
import styles from "./Landscape.module.css";

export type ScenePainter = {
  far: (ctx: CanvasRenderingContext2D, frame: Frame) => void;
  near: (ctx: CanvasRenderingContext2D, frame: Frame) => void;
};

const COAST: ScenePainter = { far: paintCoastFar, near: (ctx, frame) => paintCoastNear(ctx, frame) };

type LandscapeProps = {
  /** Sits between the distant and the near layers, so hills can stand in front of it. */
  children?: ReactNode;
  className?: string;
  painter?: ScenePainter;
  /** Pixels the train covers per second when nobody is scrolling. At 0 the view stands still. */
  cruise?: number;
  /** "scroll" lets the train pull in as the track comes into the window, instead of straight away. */
  arrive?: "at once" | "scroll";
  /** Where along the line the view starts. */
  start?: number;
  /** Where the nose of the train comes to rest, as a share of the width. */
  berth?: number;
  sunRef?: RefObject<HTMLElement | null>;
  moonRef?: RefObject<HTMLElement | null>;
};

function readNight() {
  return clamp(parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--night")) || 0);
}

export function Landscape({ children, className, painter = COAST, cruise = 105, start = 900, berth = 0.72, arrive = "at once", sunRef, moonRef }: LandscapeProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const farRef = useRef<HTMLCanvasElement>(null);
  const nearRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const farCanvas = farRef.current;
    const nearCanvas = nearRef.current;
    const far = farCanvas?.getContext("2d");
    const near = nearCanvas?.getContext("2d");
    if (!host || !farCanvas || !nearCanvas || !far || !near) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const frame: Frame = {
      w: 0,
      h: 0,
      unit: 1,
      horizon: 0,
      shore: 0,
      rail: 0,
      time: 0,
      travel: start,
      night: readNight(),
      pointerX: 0,
      pointerY: 0,
      trainFront: -1e4,
      cars: 4,
    };
    let dpr = 1;
    let request = 0;
    let last = 0;
    let boost = 0;
    let scrolled = window.scrollY;
    let pointerX = 0;
    let arrival = still.matches ? 1 : 0;

    const measure = () => {
      const style = getComputedStyle(host);
      frame.w = host.clientWidth;
      frame.h = host.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      frame.unit = clamp(Math.min(frame.w / 1050, frame.h / 830), 0.62, 1.5);
      frame.horizon = frame.h * parseFloat(style.getPropertyValue("--horizon"));
      frame.shore = frame.h * parseFloat(style.getPropertyValue("--shore"));
      frame.rail = frame.h * parseFloat(style.getPropertyValue("--rail"));
      frame.cars = clamp(Math.round((frame.w * 0.52) / (CAR_LENGTH * frame.unit)), 2, 5);
      for (const canvas of [farCanvas, nearCanvas]) {
        canvas.width = Math.round(frame.w * dpr);
        canvas.height = Math.round(frame.h * dpr);
      }
    };

    const lightAt = (element: HTMLElement | null | undefined): Light | undefined => {
      if (!element) return undefined;
      const bounds = element.getBoundingClientRect();
      if (!bounds.width) return undefined;
      const origin = host.getBoundingClientRect();
      return {
        x: bounds.left - origin.left + bounds.width / 2,
        y: bounds.top - origin.top + bounds.height / 2,
        r: bounds.width / 2,
      };
    };

    const paint = () => {
      frame.night = readNight();
      frame.sun = lightAt(sunRef?.current);
      frame.moon = lightAt(moonRef?.current);
      far.setTransform(dpr, 0, 0, dpr, 0, 0);
      near.setTransform(dpr, 0, 0, dpr, 0, 0);
      near.clearRect(0, 0, frame.w, frame.h);
      painter.far(far, frame);
      painter.near(near, frame);
    };

    const placeTrain = () => {
      const length = frame.cars * (CAR_LENGTH + CAR_GAP) * frame.unit;
      const rest = frame.w * berth;
      const { top } = host.getBoundingClientRect();
      const leaving = arrive === "scroll" ? 0 : clamp(-top / frame.h) ** 1.6 * (frame.w + length);
      const eased = 1 - (1 - arrival) ** 4;
      const drift = cruise ? Math.sin(frame.time * 0.5) * 5 * frame.unit : 0;
      frame.trainFront = -40 + (rest + 40) * eased + leaving + drift;
    };

    const tick = (now: number) => {
      const elapsed = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      const moved = Math.abs(window.scrollY - scrolled);
      scrolled = window.scrollY;
      boost += (Math.min(900, moved * 14) - boost) * Math.min(1, elapsed * 4);
      frame.pointerX += (pointerX - frame.pointerX) * Math.min(1, elapsed * 3.2);
      frame.time += elapsed;
      if (cruise) frame.travel += (cruise + boost) * frame.unit * elapsed;
      if (arrive === "scroll") {
        const visible = window.innerHeight - host.getBoundingClientRect().top - frame.rail;
        arrival += (clamp(visible / Math.min(260, frame.h - frame.rail)) - arrival) * Math.min(1, elapsed * 1.7);
      } else {
        arrival = Math.min(1, arrival + elapsed / 2.6);
      }
      placeTrain();
      paint();
      request = requestAnimationFrame(tick);
    };

    const stop = () => {
      cancelAnimationFrame(request);
      request = 0;
    };

    const play = () => {
      if (request || still.matches) return;
      last = performance.now();
      request = requestAnimationFrame(tick);
    };

    const refresh = () => {
      measure();
      placeTrain();
      paint();
    };

    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "touch") pointerX = (event.clientX / window.innerWidth) * 2 - 1;
    };

    refresh();
    const resize = new ResizeObserver(refresh);
    resize.observe(host);
    const visibility = new IntersectionObserver(([entry]) => (entry.isIntersecting ? play() : stop()), { rootMargin: "80px" });
    visibility.observe(host);
    // With reduced motion there is no loop, so repaint once when the theme changes.
    const theme = new MutationObserver(() => still.matches && requestAnimationFrame(paint));
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("pointermove", onPointer, { passive: true });

    return () => {
      stop();
      resize.disconnect();
      visibility.disconnect();
      theme.disconnect();
      window.removeEventListener("pointermove", onPointer);
    };
  }, [arrive, berth, cruise, moonRef, painter, start, sunRef]);

  return (
    <div ref={hostRef} className={[styles.host, className].filter(Boolean).join(" ")}>
      <canvas ref={farRef} aria-hidden="true" className={styles.far} />
      {children}
      <canvas ref={nearRef} aria-hidden="true" className={styles.near} />
    </div>
  );
}
