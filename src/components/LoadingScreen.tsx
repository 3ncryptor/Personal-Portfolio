"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import LogoTraceIcon from "@/components/LogoTraceIcon";
import { DRAW_IN_EASE } from "@/components/RetracingSvg";

type Phase = "tracing" | "booting" | "exit";

// Authentic systemd-style boot log — real unit/target names, personalized
// only in the final couple of lines. Cumulative "at" fractions (0-1) become
// literal Framer Motion delays, giving each line an irregular, boot-log-like
// cadence rather than a steady beat.
const BOOT_LINES: { text: string; at: number }[] = [
  { text: "[  OK  ] Started Load Kernel Modules", at: 0.06 },
  { text: "[  OK  ] Mounted /boot", at: 0.11 },
  { text: "[  OK  ] Reached target Local File Systems", at: 0.19 },
  { text: "[  OK  ] Started Network Manager", at: 0.25 },
  { text: "[  OK  ] Reached target Network", at: 0.3 },
  { text: "[  OK  ] Started OpenSSH Server", at: 0.39 },
  { text: "[  OK  ] Reached target Multi-User System", at: 0.56 },
  { text: "[  OK  ] Started aryanvibhuti.dev", at: 0.7 },
  { text: "Welcome.", at: 1.0 },
];

const TRACE_DURATION_S = 1.4;
const TRACE_HOLD_MS = 200;
const BOOT_DURATION_S = 1.5;
const BOOT_HOLD_MS = 350;
const EXIT_DURATION_MS = 900;

export default function LoadingScreen({
  onComplete,
}: {
  onComplete?: () => void;
}) {
  const [phase, setPhase] = useState<Phase>("tracing");
  const [isVisible, setIsVisible] = useState(true);
  const reducedMotion = useReducedMotion();
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const timeouts = timeoutsRef.current;
    return () => {
      timeouts.forEach(clearTimeout);
    };
  }, []);

  const bootDuration = reducedMotion ? 0 : BOOT_DURATION_S;

  function handleTraceComplete() {
    const t = setTimeout(() => setPhase("booting"), TRACE_HOLD_MS);
    timeoutsRef.current.push(t);
  }

  function handleBootComplete() {
    const t1 = setTimeout(() => {
      setPhase("exit");
      const t2 = setTimeout(() => {
        setIsVisible(false);
        onComplete?.();
      }, EXIT_DURATION_MS);
      timeoutsRef.current.push(t2);
    }, BOOT_HOLD_MS);
    timeoutsRef.current.push(t1);
  }

  if (!isVisible) return null;

  const isTracing = phase === "tracing";
  const isBootingOrLater = phase !== "tracing";
  const isExiting = phase === "exit";

  return (
    <div
      className={[
        "fixed inset-0 z-9999 flex flex-col items-center justify-center overflow-hidden",
        isExiting ? "animate-curtain-up" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={{ background: "#04060c" }}
    >
      <div className="hero-grid" aria-hidden="true" />

      <div
        className={[
          "relative flex flex-col items-center gap-6",
          "transition-opacity duration-500 ease-in-out",
          isExiting ? "opacity-0" : "opacity-100",
        ].join(" ")}
      >
        <LogoTraceIcon
          duration={TRACE_DURATION_S}
          onComplete={handleTraceComplete}
          className="h-16 w-auto"
        />

        <div
          className={[
            "h-[2px] w-[220px] overflow-hidden rounded-full bg-white/10 transition-opacity duration-300",
            isTracing ? "opacity-100" : "opacity-0",
          ].join(" ")}
          aria-hidden="true"
        >
          <motion.div
            className="h-full w-full rounded-full"
            style={{ background: "#e84d2b", transformOrigin: "left" }}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={
              reducedMotion
                ? { duration: 0 }
                : { duration: TRACE_DURATION_S, ease: DRAW_IN_EASE }
            }
          />
        </div>

        <div
          className="w-[300px] font-mono text-[13px] leading-relaxed sm:w-[360px]"
          aria-live="polite"
          aria-label="Loading"
        >
          {BOOT_LINES.map((line, i) => {
            const isLast = i === BOOT_LINES.length - 1;
            const isOk = line.text.startsWith("[  OK  ]");
            return (
              <motion.div
                key={line.text}
                initial={{ opacity: 0 }}
                animate={{ opacity: isBootingOrLater ? 1 : 0 }}
                transition={{
                  duration: reducedMotion ? 0 : 0.15,
                  delay: reducedMotion ? 0 : line.at * bootDuration,
                }}
                onAnimationComplete={
                  isLast && isBootingOrLater ? handleBootComplete : undefined
                }
              >
                {isOk ? (
                  <>
                    <span style={{ color: "#4ade80" }}>[  OK  ]</span>
                    <span className="text-white/70">
                      {line.text.slice("[  OK  ]".length)}
                    </span>
                  </>
                ) : (
                  <span className="text-white/90">{line.text}</span>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
