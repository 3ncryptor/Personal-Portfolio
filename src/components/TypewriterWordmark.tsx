"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

const WORD = "Aryan Vibhuti";
const TYPE_SPEED_MS = 90;
const HOLD_MS = 3500;
const CLEAR_MS = 400;
const PAUSE_MS = 800;

type Phase = "typing" | "holding" | "clearing" | "pausing";

interface TypewriterWordmarkProps {
  className?: string;
}

/** Loops: types the name out, holds, clears, pauses, retypes — an ambient
 * re-run of the reveal alongside the nav logo, not a one-shot mount animation. */
export default function TypewriterWordmark({ className }: TypewriterWordmarkProps) {
  const [phase, setPhase] = useState<Phase>("typing");
  const [charCount, setCharCount] = useState(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || phase !== "typing") return;
    if (charCount >= WORD.length) {
      const timeout = setTimeout(() => setPhase("holding"), 0);
      return () => clearTimeout(timeout);
    }
    const timeout = setTimeout(() => setCharCount((count) => count + 1), TYPE_SPEED_MS);
    return () => clearTimeout(timeout);
  }, [phase, charCount, reducedMotion]);

  useEffect(() => {
    if (reducedMotion || phase !== "holding") return;
    const timeout = setTimeout(() => setPhase("clearing"), HOLD_MS);
    return () => clearTimeout(timeout);
  }, [phase, reducedMotion]);

  useEffect(() => {
    if (reducedMotion || phase !== "clearing") return;
    const timeout = setTimeout(() => {
      setCharCount(0);
      setPhase("pausing");
    }, CLEAR_MS);
    return () => clearTimeout(timeout);
  }, [phase, reducedMotion]);

  useEffect(() => {
    if (reducedMotion || phase !== "pausing") return;
    const timeout = setTimeout(() => setPhase("typing"), PAUSE_MS);
    return () => clearTimeout(timeout);
  }, [phase, reducedMotion]);

  const typed = reducedMotion ? WORD : WORD.slice(0, charCount);
  const showCursor = !reducedMotion && (phase === "typing" || phase === "holding");

  return (
    <span
      className={`inline-flex items-center font-black tracking-tight ${className ?? ""}`}
      style={{ fontSize: "1.05rem", letterSpacing: "-0.01em" }}
    >
      {typed}
      {showCursor && (
        <span className="ml-0.5 inline-block h-[1em] w-px animate-pulse bg-current opacity-70" />
      )}
    </span>
  );
}
