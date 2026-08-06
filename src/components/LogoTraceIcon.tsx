"use client";

import { motion, useReducedMotion } from "framer-motion";
import { DRAW_IN_EASE } from "@/components/RetracingSvg";

// Path traced from public/logo-icon.png via potrace — the exact outline of
// the sparkle mark, not a hand-approximated lookalike.
export const TRACE_PATH = [
  "M1474 3241 c-2 -2 -4 -21 -4 -41 0 -54 -36 -244 -65 -346 -71 -242",
  "-200 -486 -358 -672 -158 -187 -370 -354 -562 -443 -113 -52 -298 -113 -392",
  "-130 -40 -7 -73 -16 -73 -19 0 -4 33 -12 73 -18 105 -16 273 -74 396 -135 320",
  "-160 577 -407 766 -735 26 -46 48 -82 49 -80 0 2 -1 136 -4 298 l-5 295 -49",
  "70 c-28 39 -105 125 -173 193 l-122 123 122 122 c132 133 223 252 256 335 25",
  "63 103 369 131 513 19 101 58 234 66 226 2 -2 8 -59 14 -128 12 -145 43 -253",
  "125 -424 103 -217 197 -349 377 -526 l128 -126 -63 -53 c-204 -177 -396 -458",
  "-501 -735 -15 -38 -30 -79 -35 -89 -6 -15 -12 -6 -30 45 -13 35 -44 106 -70",
  "158 l-46 93 -8 -33 c-4 -19 -13 -155 -19 -303 -11 -251 -11 -273 6 -335 35",
  "-123 66 -266 66 -299 l0 -33 98 3 c95 3 97 3 99 28 20 202 95 455 192 649 66",
  "130 107 195 199 309 227 284 560 484 932 563 144 30 145 30 58 46 -176 31",
  "-415 118 -554 203 -174 107 -359 281 -487 460 -87 122 -196 341 -247 498 -46",
  "141 -90 346 -90 420 l0 51 -96 3 c-53 2 -98 1 -100 -1z",
].join(" ");

// DRAW_IN preset from the animated-svg-retrace skill: pathLength 0 -> 1.
interface LogoTraceIconProps {
  className?: string;
  /** Seconds for the draw-in. */
  duration?: number;
  onComplete?: () => void;
}

export default function LogoTraceIcon({
  className,
  duration = 1.4,
  onComplete,
}: LogoTraceIconProps) {
  const reducedMotion = useReducedMotion();

  return (
    <svg viewBox="0 0 313 325" className={className} fill="none" aria-hidden="true">
      <g transform="translate(0,325) scale(0.1,-0.1)">
        <motion.path
          d={TRACE_PATH}
          stroke="white"
          strokeWidth={60}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: reducedMotion ? 1 : 0 }}
          animate={{ pathLength: 1 }}
          transition={
            reducedMotion
              ? { duration: 0 }
              : { duration, ease: DRAW_IN_EASE }
          }
          onAnimationComplete={onComplete}
        />
      </g>
    </svg>
  );
}
