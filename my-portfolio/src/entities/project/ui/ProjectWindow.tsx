"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import { exhibitFor } from "@/entities/project/scenes";
import type { Scene, View } from "@/entities/project/scenes/scene";
import { Landscape } from "@/shared/ui/Landscape";
import styles from "./ProjectWindow.module.css";

const VISIBLE_WIDTH = 760;
const VISIBLE_HEIGHT = 420;

/** A train window with a small working drawing of the project in it, or the passing landscape if it has none. */
export function ProjectWindow({ projectId, className }: { projectId: string; className?: string }) {
  const exhibit = exhibitFor(projectId);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<Scene>(null);
  const wakeRef = useRef<() => void>(() => {});
  const create = exhibit?.create;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !create) return;

    const scene = create();
    sceneRef.current = scene;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const view: View = { left: 0, right: 0, top: 0, bottom: 0, time: 0, dt: 0, pointer: null };
    let scale = 1;
    let dpr = 1;
    let request = 0;
    let last = 0;
    let awakeUntil = 0;

    const measure = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const { clientWidth: w, clientHeight: h } = canvas;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      scale = Math.min(w / VISIBLE_WIDTH, h / VISIBLE_HEIGHT) || 1;
      view.right = w / 2 / scale;
      view.left = -view.right;
      view.bottom = h / 2 / scale;
      view.top = -view.bottom;
    };

    const paint = (dt: number) => {
      view.dt = dt;
      view.time += dt;
      ctx.setTransform(scale * dpr, 0, 0, scale * dpr, canvas.width / 2, canvas.height / 2);
      scene.draw(ctx, view);
      const night = parseFloat(getComputedStyle(canvas).getPropertyValue("--night")) || 0;
      if (night > 0) {
        ctx.fillStyle = `rgba(5, 18, 30, ${night * 0.34})`;
        ctx.fillRect(view.left, view.top, view.right - view.left, view.bottom - view.top);
      }
    };

    const tick = (now: number) => {
      paint(Math.min(0.04, (now - last) / 1000 || 0.016));
      last = now;
      request = still.matches && now > awakeUntil ? 0 : requestAnimationFrame(tick);
    };

    const play = () => {
      if (request) return;
      last = performance.now();
      request = requestAnimationFrame(tick);
    };

    const stop = () => {
      cancelAnimationFrame(request);
      request = 0;
    };

    // With reduced motion a scene only moves for a moment after someone uses it.
    wakeRef.current = () => {
      awakeUntil = performance.now() + 2600;
      play();
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const bounds = canvas.getBoundingClientRect();
      view.pointer = { x: (event.clientX - bounds.left) / scale + view.left, y: (event.clientY - bounds.top) / scale + view.top };
    };
    const onLeave = () => {
      view.pointer = null;
    };

    measure();
    for (let i = 0; i < 40; i += 1) paint(0.03);
    const resize = new ResizeObserver(() => {
      measure();
      paint(0);
    });
    resize.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => (entry.isIntersecting && !still.matches ? play() : stop()));
    visibility.observe(canvas);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);

    return () => {
      stop();
      resize.disconnect();
      visibility.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, [create]);

  const press = (event: MouseEvent<HTMLCanvasElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const scale = Math.min(bounds.width / VISIBLE_WIDTH, bounds.height / VISIBLE_HEIGHT);
    sceneRef.current?.press((event.clientX - bounds.left - bounds.width / 2) / scale, (event.clientY - bounds.top - bounds.height / 2) / scale);
    wakeRef.current();
  };

  return (
    <div className={[styles.frame, className].filter(Boolean).join(" ")}>
      <div className={styles.window}>
        {exhibit ? (
          <canvas ref={canvasRef} role="img" aria-label={exhibit.label} onClick={press} className={styles.canvas} />
        ) : (
          <Landscape className={styles.view} />
        )}
      </div>
      {exhibit && (
        <button
          type="button"
          className={styles.action}
          onClick={() => {
            sceneRef.current?.act();
            wakeRef.current();
          }}
        >
          {exhibit.action}
        </button>
      )}
    </div>
  );
}
