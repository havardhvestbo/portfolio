"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useStillness } from "@/shared/lib/use-stillness";

const UNLIT = 0.22;

function Word({ children, progress, from, to }: { children: string; progress: MotionValue<number>; from: number; to: number }) {
  const opacity = useTransform(progress, [from, to], [UNLIT, 1]);
  return <motion.span style={{ opacity }}>{children}</motion.span>;
}

/** Lights up word by word as it is scrolled through the window. */
export function LitText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const still = useStillness();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.86", "end 0.5"] });
  const words = text.split(" ");

  return (
    <span ref={ref} className={className} style={{ display: "block" }}>
      {still
        ? text
        : words.map((word, index) => (
            <span key={index}>
              <Word progress={scrollYProgress} from={index / (words.length + 2)} to={(index + 3) / (words.length + 2)}>
                {word}
              </Word>{" "}
            </span>
          ))}
    </span>
  );
}
