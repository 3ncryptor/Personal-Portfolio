"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "framer-motion";
import { RetracingSvg, ARROW_ELEMENTS } from "@/components/RetracingSvg";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const steps = [
  {
    num: "01",
    title: "Architecture & Threat Model",
    dots: 1, // 1 active (orange), 2 gray
    description:
      "Every project starts with the real problem, not a feature list. I map the architecture, the data flow, and the security boundaries before writing a line of production code.",
  },
  {
    num: "02",
    title: "Build & Harden",
    dots: 2,
    description:
      "Clean, typed, tested code — built the way it needs to hold up in production, not just in a demo. Security and performance are part of the build, not a pass at the end.",
  },
  {
    num: "03",
    title: "Ship & Automate",
    dots: 3,
    description:
      "Launch is the start, not the finish. I stay close to what I've shipped — fixing, hardening, and automating as the product grows.",
  },
];

// Subtle linear repeating diagonal lines with shallow angle (18.4deg slope) for clean alignment
const SHALLOW_STRIPE_PATTERN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='8'%3E%3Cline x1='0' y1='8' x2='24' y2='0' stroke='rgba(0,0,0,0.06)' stroke-width='1.2'/%3E%3C/svg%3E")`;

function StepDots({ active, total = 3 }: { active: number; total?: number }) {
  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className="rounded-full"
          style={{
            width: "9px",
            height: "9px",
            background: i < active ? "#e84d2b" : "#d0cdc9",
          }}
        />
      ))}
    </div>
  );
}

export default function ProcessSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const ctx = gsap.context(() => {
      const header = sectionRef.current?.querySelector(".approach-header");
      if (header) {
        gsap.fromTo(
          header,
          { opacity: 0, y: reducedMotion ? 0 : -10 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: "power2.out",
            scrollTrigger: {
              trigger: header,
              start: "top 90%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }

      if (cardsRef.current) {
        const cards = cardsRef.current.querySelectorAll(".step-card");
        gsap.fromTo(
          cards,
          { opacity: 0, y: reducedMotion ? 0 : 50 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.16,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: {
              trigger: cardsRef.current,
              start: "top 85%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }

      if (bottomRef.current) {
        gsap.fromTo(
          bottomRef.current,
          { opacity: 0, y: reducedMotion ? 0 : 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
              trigger: bottomRef.current,
              start: "top 88%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="process"
      ref={sectionRef}
      data-nav-theme="light"
      className="w-full relative overflow-hidden"
      style={{ background: "#f0efed" }}
    >
      {/* Top Divider line with + symbol (exact same line UI as Works & Intro sections) */}
      <div className="flex items-center px-6 md:px-10 pt-6">
        <div className="flex-1 h-px" style={{ background: "#d5d2cd" }} />
        <span className="mx-4 text-sm" style={{ color: "#aaa" }}>+</span>
        <div className="flex-1 h-px" style={{ background: "#d5d2cd" }} />
      </div>

      {/* Header row */}
      <div className="approach-header flex items-center justify-between px-6 md:px-10 py-5">
        <div className="flex items-center gap-2">
          <span
            className="inline-block rounded-sm"
            style={{ width: "12px", height: "12px", background: "#e84d2b", flexShrink: 0 }}
          />
          <span className="text-sm font-medium" style={{ color: "#333" }}>
            Approach Style
          </span>
        </div>
        <span className="text-sm" style={{ color: "#888" }}>
          (AV® — 02)
        </span>
        <span className="text-sm" style={{ color: "#888" }}>
          &copy;{new Date().getFullYear()}
        </span>
      </div>

      {/* Three step cards */}
      <div
        ref={cardsRef}
        className="grid grid-cols-1 md:grid-cols-3 gap-4 px-6 md:px-10 pb-8"
      >
        {steps.map((step) => (
          <div
            key={step.num}
            className="step-card group relative overflow-hidden rounded-2xl p-7 flex flex-col justify-between transition-transform duration-500 ease-out hover:scale-[1.02]"
            style={{
              background: "#e8e5e1",
              minHeight: "320px",
            }}
          >
            {/* Linear repeating lines with shallow angle */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                backgroundImage: SHALLOW_STRIPE_PATTERN,
                backgroundRepeat: "repeat",
                opacity: 0.9,
              }}
            />

            {/* Top row: number + dots */}
            <div className="relative z-10 flex items-start justify-between">
              <span
                className="font-black leading-none select-none"
                style={{
                  fontSize: "clamp(2rem, 4vw, 3rem)",
                  color: "#111",
                  letterSpacing: "-0.03em",
                  fontFamily: "monospace",
                }}
              >
                {step.num}
              </span>
              <StepDots active={step.dots} />
            </div>

            {/* Spacer */}
            <div className="flex-1" />

            {/* Title + badge */}
            <div className="relative z-10 flex items-center gap-2 mb-3">
              <span
                className="inline-block rounded-sm flex-shrink-0"
                style={{ width: "10px", height: "10px", background: "#e84d2b" }}
              />
              <span className="font-bold text-sm" style={{ color: "#111" }}>
                {step.title}
              </span>
            </div>

            {/* Description */}
            <p
              className="relative z-10 leading-relaxed"
              style={{ fontSize: "0.83rem", color: "#555", lineHeight: 1.65 }}
            >
              {step.description}
            </p>
          </div>
        ))}
      </div>

      {/* Bottom: CTA */}
      <div
        ref={bottomRef}
        className="flex px-6 md:px-10 pb-16 pt-4"
      >
        {/* CTA Button — hover without shadow */}
        <a
          href="#contact"
          className="flex items-center gap-0 rounded-full transition-transform duration-300 hover:scale-105 active:scale-[0.97]"
          style={{
            background: "#e8e5e1",
            paddingLeft: "5px",
            paddingRight: "22px",
            paddingTop: "5px",
            paddingBottom: "5px",
          }}
        >
          <span
            className="flex items-center justify-center rounded-full mr-3 flex-shrink-0"
            style={{ background: "#e84d2b", width: "38px", height: "38px" }}
          >
            <RetracingSvg
              elements={ARROW_ELEMENTS}
              viewBox="0 0 14 14"
              width={14}
              height={14}
              stroke="white"
              strokeWidth={1.8}
              trigger="hover"
            />
          </span>
          <span className="text-sm font-semibold" style={{ color: "#111" }}>
            Contact now
          </span>
        </a>
      </div>
    </section>
  );
}
