"use client";

import type { ElementType } from "react";
import { motion, useReducedMotion } from "framer-motion";

export type SvgTag =
  | "path"
  | "circle"
  | "ellipse"
  | "line"
  | "polyline"
  | "polygon"
  | "rect";
export type SvgElementDef = [SvgTag, Record<string, string | number>];

interface ChoreographyDef {
  /** Which element indices animate; rest are static. Default: all. */
  animateIndices?: number[];
  /** Play order — list of indices from animateIndices. Default: sequential. */
  order?: number[];
  /** Seconds between each element's start. Default: min(0.06, 0.5/n). */
  staggerStep?: number;
}

interface AnimationDef {
  /** pathLength keyframes: [1,0,1]=retrace, [0,1]=draw-in, [1,0]=erase */
  pathLength: number[];
  /** Framer Motion times array (0-1), same length as pathLength. */
  times?: number[];
  duration?: number;
  ease?: string | number[];
  repeat?: number;
  repeatType?: "loop" | "reverse" | "mirror";
}

interface RetracingSvgProps {
  elements: SvgElementDef[];
  viewBox?: string;
  width?: number | string;
  height?: number | string;
  strokeWidth?: number;
  stroke?: string;
  className?: string;
  trigger?: "hover" | "mount" | "inview" | "loop";
  animation?: AnimationDef;
  choreography?: ChoreographyDef;
  ariaHidden?: boolean;
}

const MOTION_TAG: Record<SvgTag, ElementType> = {
  path: motion.path,
  circle: motion.circle,
  ellipse: motion.ellipse,
  line: motion.line,
  polyline: motion.polyline,
  polygon: motion.polygon,
  rect: motion.rect,
};

export const RETRACE: AnimationDef = {
  pathLength: [1, 0, 1],
  times: [0, 0.45, 1],
  duration: 0.6,
  ease: "easeInOut",
};

export const DRAW_IN_DURATION = 0.7;
export const DRAW_IN_EASE: [number, number, number, number] = [0.23, 1, 0.32, 1];

export const DRAW_IN: AnimationDef = {
  pathLength: [0, 1],
  times: [0, 1],
  duration: DRAW_IN_DURATION,
  ease: DRAW_IN_EASE,
};

/** Diagonal arrow used across CTA pills — split at each `M` for a 3-stroke stagger. */
export const ARROW_ELEMENTS: SvgElementDef[] = [
  ["path", { d: "M2 12L12 2", key: "diagonal" }],
  ["path", { d: "M12 2H5", key: "tail-h" }],
  ["path", { d: "M12 2V9", key: "tail-v" }],
];

/** Clock-with-hand "retry" icon used on the error page. */
export const RETRY_ELEMENTS: SvgElementDef[] = [
  ["path", { d: "M7 2V7L10 9", strokeWidth: 1.8, key: "hand" }],
  ["circle", { cx: 7, cy: 7, r: 5.5, strokeWidth: 1.4, key: "face" }],
];

/** Hamburger menu icon. */
export const HAMBURGER_ELEMENTS: SvgElementDef[] = [
  ["path", { d: "M4 6h16", key: "top" }],
  ["path", { d: "M4 12h16", key: "mid" }],
  ["path", { d: "M4 18h16", key: "bottom" }],
];

/** Close ("X") icon. */
export const CLOSE_ELEMENTS: SvgElementDef[] = [
  ["path", { d: "M18 6 6 18", key: "d1" }],
  ["path", { d: "m6 6 12 12", key: "d2" }],
];

export function RetracingSvg({
  elements,
  viewBox = "0 0 24 24",
  width = 24,
  height = 24,
  strokeWidth = 2,
  stroke = "currentColor",
  className,
  trigger = "hover",
  animation = RETRACE,
  choreography = {},
  ariaHidden = true,
}: RetracingSvgProps) {
  const reducedMotion = useReducedMotion();

  const animateIndices =
    choreography.animateIndices ?? elements.map((_, i) => i);
  const order = choreography.order ?? [...animateIndices];
  const staggerStep =
    choreography.staggerStep ??
    Math.min(0.06, 0.5 / Math.max(animateIndices.length, 1));

  const isHover = trigger === "hover";
  const isLoop = trigger === "loop";

  const svgProps = isHover
    ? { initial: "rest", whileHover: "animate" }
    : trigger === "inview"
      ? {
          initial: "rest",
          whileInView: "animate",
          viewport: { once: true, amount: 0.3 },
        }
      : { initial: "rest", animate: "animate" };

  return (
    <motion.svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBox}
      width={width}
      height={height}
      fill="none"
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden={ariaHidden}
      {...svgProps}
    >
      {elements.map(([tag, attrs], i) => {
        const { key, ...rest } = attrs as Record<string, unknown> & {
          key?: string;
        };
        const Tag = MOTION_TAG[tag];
        const shouldAnimate = animateIndices.includes(i) && !reducedMotion;

        if (!shouldAnimate) {
          return <Tag key={key ?? i} {...(rest as object)} />;
        }

        const delay = order.indexOf(i) * staggerStep;

        return (
          <Tag
            key={key ?? i}
            {...(rest as object)}
            variants={{
              rest: { pathLength: animation.pathLength[0] },
              animate: {
                pathLength: animation.pathLength,
                transition: {
                  duration: animation.duration ?? 0.6,
                  times: animation.times,
                  ease: animation.ease ?? "easeInOut",
                  delay,
                  repeat: isLoop ? Infinity : animation.repeat ?? 0,
                  repeatType: animation.repeatType ?? "loop",
                },
              },
            }}
          />
        );
      })}
    </motion.svg>
  );
}
