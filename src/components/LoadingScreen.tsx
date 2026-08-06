"use client";

import { useEffect, useState, useRef } from "react";

type Phase = "counting" | "subtitle" | "exit";

export default function LoadingScreen({
  onComplete,
}: {
  onComplete?: () => void;
}) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<Phase>("counting");
  const [isVisible, setIsVisible] = useState(true);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);

  const COUNT_DURATION = 2400;
  const SUBTITLE_HOLD = 1000;
  const EXIT_DURATION = 900;

  useEffect(() => {
    const animate = (timestamp: number) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const elapsed = timestamp - startTimeRef.current;
      const raw = elapsed / COUNT_DURATION;
      const eased = 1 - Math.pow(1 - Math.min(raw, 1), 2.8);
      setProgress(Math.floor(eased * 100));

      if (raw < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        setProgress(100);
        // Brief pause, then show subtitle
        setTimeout(() => {
          setPhase("subtitle");
          // Hold subtitle, then exit
          setTimeout(() => {
            setPhase("exit");
            setTimeout(() => {
              setIsVisible(false);
              onComplete?.();
            }, EXIT_DURATION);
          }, SUBTITLE_HOLD);
        }, 150);
      }
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!isVisible) return null;

  const isCounting = phase === "counting";
  const isSubtitle = phase === "subtitle";
  const isExiting = phase === "exit";

  return (
    <div
      className={[
        "fixed inset-0 z-9999 flex items-center justify-center overflow-hidden",
        "bg-black",
        isExiting ? "animate-curtain-up" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* ── Centered brand name ── */}
      <div className="relative flex items-center justify-center">
        {/* "Aryan Vibhuti" – fades out when subtitle appears */}
        <span
          className={[
            "select-none text-[clamp(28px,5vw,52px)] font-light tracking-[-0.03em] text-white",
            "transition-all duration-700 ease-in-out",
            isSubtitle || isExiting
              ? "opacity-0 -translate-y-3"
              : "opacity-100 translate-y-0",
            isCounting ? "animate-fade-in" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          Aryan Vibhuti
        </span>

        {/* Subtitle – fades in when phase = subtitle */}
        <span
          className={[
            "absolute select-none text-2xl font-light tracking-[-0.02em] text-white/80",
            "transition-all duration-700 ease-in-out",
            isSubtitle
              ? "opacity-100 translate-y-0"
              : isExiting
                ? "opacity-0 -translate-y-3"
                : "opacity-0 translate-y-3",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          Blending Creativity &amp; Code
        </span>
      </div>

      {/* ── Progress counter – bottom right ── */}
      <div
        className={[
          "absolute bottom-8 right-10",
          "font-mono text-[clamp(36px,6vw,72px)] font-light leading-none tracking-tight text-white/40",
          "transition-all duration-500 ease-in-out",
          isSubtitle || isExiting
            ? "opacity-0 translate-y-4"
            : "opacity-100 translate-y-0",
        ]
          .filter(Boolean)
          .join(" ")}
        aria-live="polite"
        aria-label={`Loading ${progress}%`}
      >
        {progress}%
      </div>
    </div>
  );
}
