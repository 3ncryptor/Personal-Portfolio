"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { motion, useReducedMotion } from "framer-motion";
import SiteHeader from "@/components/SiteHeader";
import { DRAW_IN_DURATION, DRAW_IN_EASE } from "@/components/RetracingSvg";

const SEAL_STAGGER = 0.12;

function sealVariant(index: number, reducedMotion: boolean | null) {
  if (reducedMotion) return { pathLength: 1 };
  return {
    pathLength: [0, 1],
    transition: {
      duration: DRAW_IN_DURATION,
      ease: DRAW_IN_EASE,
      delay: 0.4 + index * SEAL_STAGGER,
    },
  };
}

const ROLES = [
  "Full-Stack Developer",
  "AI Engineer",
  "Security Researcher",
  "Founder, BellCurve Studio",
];

const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export default function HeroSection() {
  const heroRef = useRef<HTMLDivElement>(null);
  const roleRef = useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const roleEl = roleRef.current;
    if (!roleEl) return;

    let roleIndex = 0;
    let cycleTimeout: NodeJS.Timeout;
    let currentTween: gsap.core.Tween | null = null;
    const state = { progress: 0 };

    function scrambleTo(target: string) {
      if (currentTween) currentTween.kill();
      state.progress = 0;
      currentTween = gsap.to(state, {
        progress: 1,
        duration: 0.6,
        ease: "power1.out",
        onUpdate: () => {
          const revealCount = Math.floor(state.progress * target.length);
          let out = "";
          for (let i = 0; i < target.length; i++) {
            out +=
              i < revealCount
                ? target[i]
                : SCRAMBLE_CHARS[
                    Math.floor(Math.random() * SCRAMBLE_CHARS.length)
                  ];
          }
          if (roleEl) roleEl.textContent = out;
        },
      });
    }

    function nextRole() {
      roleIndex = (roleIndex + 1) % ROLES.length;
      scrambleTo(ROLES[roleIndex]);
      cycleTimeout = setTimeout(nextRole, 2500);
    }
    cycleTimeout = setTimeout(nextRole, 2500);

    return () => {
      clearTimeout(cycleTimeout);
      if (currentTween) currentTween.kill();
    };
  }, []);

  return (
    <>
      <div className="hero" id="hero" ref={heroRef}>
        <SiteHeader />

        <div className="hero-grid" aria-hidden="true" />

        <span className="hero-index-tag">(AV® — 01)</span>

        <div className="hero-rail hero-rail-left" aria-hidden="true">
          <span>Available for Work</span>
        </div>
        <div className="hero-rail hero-rail-right" aria-hidden="true">
          <span>aryanvibhuti@gmail.com</span>
        </div>

        <div className="absolute bottom-6 left-8 z-20 md:left-12 md:bottom-10 pointer-events-none">
          <div className="mb-2">
            <span className="text-white/70 font-medium select-none text-sm md:text-base tracking-wide">
              &copy;{new Date().getFullYear()}
            </span>
          </div>

          <div>
            <h1
              className="text-white font-black leading-none select-none tracking-tighter"
              style={{
                fontSize: "clamp(5.5rem, 15vw, 15rem)",
                letterSpacing: "-0.04em",
                lineHeight: 0.85,
              }}
            >
              Aryan
              <span
                style={{
                  color: "#e84d2b",
                  display: "inline-block",
                  marginLeft: "0.08em",
                  fontSize: "0.65em",
                  verticalAlign: "top",
                  lineHeight: 1,
                  transform: "rotate(12deg)",
                  transformOrigin: "center",
                }}
              >
                *
              </span>
            </h1>
            <p
              className="text-white/60 font-mono select-none mt-3"
              style={{ fontSize: "clamp(0.85rem, 1.4vw, 1.05rem)" }}
            >
              <span ref={roleRef}>{ROLES[0]}</span>
            </p>
          </div>
        </div>

        <div
          className="absolute bottom-12 right-8 z-20 flex flex-col items-end gap-3 md:right-12 md:bottom-16 pointer-events-none"
          style={{ maxWidth: "260px" }}
        >
          <div
            className="flex items-center justify-center rounded-full border border-white/60 mb-1"
            style={{ width: "48px", height: "48px" }}
          >
            <svg viewBox="0 0 52 52" fill="none" width="36" height="36" aria-hidden="true">
              <motion.circle
                cx="26"
                cy="26"
                r="20"
                stroke="white"
                strokeWidth="1.2"
                initial={{ pathLength: reducedMotion ? 1 : 0 }}
                animate={sealVariant(0, reducedMotion)}
              />
              <motion.ellipse
                cx="26"
                cy="26"
                rx="10"
                ry="20"
                stroke="white"
                strokeWidth="1.2"
                initial={{ pathLength: reducedMotion ? 1 : 0 }}
                animate={sealVariant(1, reducedMotion)}
              />
              <motion.path
                d="M6 26 Q26 18 46 26"
                stroke="white"
                strokeWidth="1.2"
                initial={{ pathLength: reducedMotion ? 1 : 0 }}
                animate={sealVariant(2, reducedMotion)}
              />
              <motion.path
                d="M6 26 Q26 34 46 26"
                stroke="white"
                strokeWidth="1.2"
                initial={{ pathLength: reducedMotion ? 1 : 0 }}
                animate={sealVariant(3, reducedMotion)}
              />
              <motion.text
                x="26"
                y="30"
                textAnchor="middle"
                fill="white"
                fontSize="8"
                fontWeight="700"
                fontFamily="sans-serif"
                initial={{ opacity: reducedMotion ? 1 : 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4, delay: reducedMotion ? 0 : 0.4 + 4 * SEAL_STAGGER }}
              >
                AV®
              </motion.text>
            </svg>
          </div>

          <p
            className="text-right text-white/80 leading-snug font-normal select-none"
            style={{
              fontSize: "clamp(0.78rem, 1vw, 0.88rem)",
              letterSpacing: "-0.01em",
            }}
          >
            Hi, I&apos;m Aryan® — a full-stack developer and AI engineer
            based in New Delhi. I build production systems, security-minded
            infrastructure, and the automations that keep them running.
          </p>

          <div
            className="w-2.5 h-2.5 rounded-full"
            style={{ background: "#e84d2b" }}
          />
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 opacity-70 pointer-events-none">
          <span className="text-white text-[10px] tracking-[0.3em] font-semibold uppercase">
            SCROLL
          </span>
          <div className="w-px h-10 bg-white/30 relative overflow-hidden">
            <div
              className="w-full bg-white absolute top-0"
              style={{
                height: "40%",
                animation: "scrollLine 1.8s ease-in-out infinite",
              }}
            />
          </div>
        </div>
      </div>
    </>
  );
}
