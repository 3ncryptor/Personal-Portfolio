"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

const FADE_DURATION_S = 0.35;
const FADE_EASE: [number, number, number, number] = [0.23, 1, 0.32, 1];

export default function Template({ children }: { children: ReactNode }) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={{ opacity: reducedMotion ? 1 : 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: FADE_DURATION_S, ease: FADE_EASE }}
    >
      {children}
    </motion.div>
  );
}
