"use client";

import { useRef } from "react";
import { motion, useScroll } from "framer-motion";
import { useStillness } from "@/shared/lib/use-stillness";
import styles from "./CvPage.module.css";

/** Fills up beside a list of stops as you read down it. */
export function TravelledLine() {
  const ref = useRef<HTMLLIElement>(null);
  const still = useStillness();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.62", "end 0.62"] });

  return (
    <li ref={ref} role="presentation" aria-hidden="true" className={styles.track}>
      <motion.span className={styles.travelled} style={{ scaleY: still ? 1 : scrollYProgress }} />
    </li>
  );
}
