"use client";

import { motion } from "framer-motion";
import styles from "./AboutPage.module.css";

const VALUES = [
  "Ask questions before jumping to solutions",
  "Write code the next person can understand",
  "Include accessibility from the start",
  "Share what I learn and listen to others",
];

const DRAW = 1.5;

export function ValuesLine() {
  return (
    <motion.ol initial="hidden" whileInView="shown" viewport={{ once: true, amount: 0.4 }} className={styles.line}>
      <motion.li
        role="presentation"
        aria-hidden="true"
        className={styles.track}
        variants={{ hidden: { scale: 0 }, shown: { scale: 1, transition: { duration: DRAW, ease: [0.5, 0, 0.2, 1] } } }}
      />
      {VALUES.map((value, index) => (
        <motion.li
          key={value}
          className={styles.value}
          variants={{
            hidden: { opacity: 0, y: 22 },
            shown: { opacity: 1, y: 0, transition: { duration: 0.6, delay: (index / VALUES.length) * DRAW, ease: [0.22, 1, 0.36, 1] } },
          }}
        >
          {value}
        </motion.li>
      ))}
    </motion.ol>
  );
}
