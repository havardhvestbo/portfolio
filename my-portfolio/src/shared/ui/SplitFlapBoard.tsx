"use client";

import { useEffect, useRef } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/.#";
const FLIP = 62;
const ASPECT = 1.5;

type Cell = { from: string; to: string; queue: string[]; startsAt: number };

type SplitFlapBoardProps = {
  /** One string per row. Everything is padded to `columns`, so spaces place the text. */
  rows: string[];
  columns: number;
  /** Characters from this column on are set in yellow. */
  accentFrom?: number;
  className?: string;
};

const glyphAt = (rows: string[], row: number, column: number) => (rows[row]?.[column] ?? " ").toUpperCase();

/** A departure board. It is only a picture of its rows, so say the same thing in text next to it. */
export function SplitFlapBoard({ rows, columns, accentFrom = Infinity, className }: SplitFlapBoardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cellsRef = useRef<Cell[]>([]);
  const wakeRef = useRef<(() => void) | null>(null);
  const rowsRef = useRef(rows);
  const count = rows.length;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    cellsRef.current = Array.from({ length: count * columns }, () => ({ from: " ", to: " ", queue: [], startsAt: 0 }));
    let request = 0;
    let onScreen = false;
    let dpr = 1;
    let cellW = 0;
    let cellH = 0;
    let family = "sans-serif";

    const measure = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cellW = canvas.clientWidth / columns;
      cellH = cellW * ASPECT;
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(cellH * count * dpr);
      family = getComputedStyle(canvas).fontFamily;
    };

    /** Draws the upper or lower half of a flap, squashed by `scale` as it turns. */
    const half = (glyph: string, x: number, y: number, upper: boolean, scale: number, shade: number, accent: boolean) => {
      const w = cellW * 0.9;
      const h = cellH * 0.88;
      const middle = y + cellH / 2;
      ctx.save();
      ctx.translate(x + cellW / 2, middle);
      ctx.scale(1, scale);
      ctx.beginPath();
      const radius = cellW * 0.13;
      if (upper) ctx.roundRect(-w / 2, -h / 2, w, h / 2 - 0.5, [radius, radius, 0, 0]);
      else ctx.roundRect(-w / 2, 0.5, w, h / 2 - 0.5, [0, 0, radius, radius]);
      ctx.fillStyle = upper ? "#22454e" : "#1b3a42";
      ctx.fill();
      ctx.clip();
      if (glyph !== " ") {
        ctx.fillStyle = accent ? "#ffce4f" : "#f4faf9";
        ctx.fillText(glyph, 0, cellH * 0.035);
      }
      if (shade > 0) {
        ctx.fillStyle = `rgba(4, 16, 20, ${shade})`;
        ctx.fillRect(-w, -h, w * 2, h * 2);
      }
      ctx.restore();
    };

    const paint = (now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvas.clientWidth, cellH * count);
      ctx.font = `700 ${cellH * 0.66}px ${family}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      let turning = false;
      cellsRef.current.forEach((cell, index) => {
        const x = (index % columns) * cellW;
        const y = Math.floor(index / columns) * cellH;
        const accent = index % columns >= accentFrom;

        let t = (now - cell.startsAt) / FLIP;
        while (t >= 1 && (cell.queue.length || cell.from !== cell.to)) {
          cell.from = cell.to;
          cell.to = cell.queue.shift() ?? cell.to;
          cell.startsAt += FLIP;
          t -= 1;
        }
        const flipping = cell.from !== cell.to && t > 0;
        turning ||= cell.queue.length > 0 || cell.from !== cell.to;

        half(flipping ? cell.to : cell.from, x, y, true, 1, 0, accent);
        half(cell.from, x, y, false, 1, 0, accent);
        if (!flipping) return;
        if (t < 0.5) half(cell.from, x, y, true, 1 - t * 2, t * 0.9, accent);
        else half(cell.to, x, y, false, t * 2 - 1, (1 - t) * 0.9, accent);
      });
      return turning;
    };

    const tick = (now: number) => {
      request = paint(now) ? requestAnimationFrame(tick) : 0;
    };

    const turnTo = () => {
      const now = performance.now();
      cellsRef.current.forEach((cell, index) => {
        const row = Math.floor(index / columns);
        const column = index % columns;
        const target = glyphAt(rowsRef.current, row, column);
        if (still.matches) {
          Object.assign(cell, { from: target, to: target, queue: [] });
          return;
        }
        if (cell.to === target && !cell.queue.length) return;
        const steps = 3 + Math.floor(Math.random() * 7);
        const passing = Array.from({ length: steps }, () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]);
        cell.queue = [...passing, target];
        if (cell.from === cell.to) {
          cell.to = cell.queue.shift()!;
          cell.startsAt = now + column * 14 + row * 55;
        }
      });
      if (still.matches) paint(now);
      else request ||= requestAnimationFrame(tick);
    };

    // The board stays blank until it can be seen, so nobody misses it turning.
    wakeRef.current = () => {
      if (onScreen) turnTo();
    };

    measure();
    paint(0);
    document.fonts?.ready.then(() => {
      measure();
      if (!request) paint(performance.now());
    });
    const resize = new ResizeObserver(() => {
      measure();
      if (!request) paint(performance.now());
    });
    resize.observe(canvas);
    const visibility = new IntersectionObserver(
      ([entry]) => {
        const appeared = entry.isIntersecting && !onScreen;
        onScreen = entry.isIntersecting;
        if (appeared) turnTo();
      },
      { threshold: 0.35 },
    );
    visibility.observe(canvas);

    return () => {
      cancelAnimationFrame(request);
      resize.disconnect();
      visibility.disconnect();
      wakeRef.current = null;
    };
  }, [accentFrom, columns, count]);

  useEffect(() => {
    rowsRef.current = rows;
    wakeRef.current?.();
  }, [rows]);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} style={{ width: "100%", aspectRatio: `${columns} / ${count * ASPECT}` }} />;
}
