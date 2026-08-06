"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "framer-motion";
import { RetracingSvg, ARROW_ELEMENTS } from "@/components/RetracingSvg";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const WORDS = [
  "Self-taught,", "two", "years", "of", "professional", "experience,",
  "and", "a", "longer", "interest", "in", "cybersecurity.", "Along",
  "the", "way,", "I've", "helped", "run", "two", "developer",
  "communities,", "built", "DevStack,", "AlgoLedger,", "and",
  "MailSender,", "and", "started", "a", "small", "studio", "called",
  "BellCurve."
];

export default function IntroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const wordsRef = useRef<HTMLSpanElement[]>([]);
  const ctaRef = useRef<HTMLDivElement>(null);
  const colsRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!sectionRef.current || !wordsRef.current.length) return;

      // Scroll-driven word reveal WITHOUT pinning (no scroll freezing)
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 75%",
          end: "bottom 50%",
          scrub: 0.5,
        },
      });

      // Word-by-word reveal from opacity 0.15 to 1
      tl.to(wordsRef.current, {
        opacity: 1,
        color: "#111111",
        stagger: 0.05,
        ease: "none",
      });

      // Reveal CTA & columns as user scrolls
      if (ctaRef.current) {
        gsap.fromTo(
          ctaRef.current,
          { opacity: 0, y: reducedMotion ? 0 : 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power2.out",
            scrollTrigger: {
              trigger: ctaRef.current,
              start: "top 85%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }

      if (colsRef.current) {
        const cols = colsRef.current.children;
        gsap.fromTo(
          cols,
          { opacity: 0, y: reducedMotion ? 0 : 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.15,
            ease: "power2.out",
            scrollTrigger: {
              trigger: colsRef.current,
              start: "top 85%",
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
      id="about"
      ref={sectionRef}
      data-nav-theme="light"
      className="relative w-full overflow-hidden"
      style={{ background: "#f0efed" }}
    >
      {/* Decorative background blobs */}
      <div
        className="pointer-events-none absolute -left-32 top-0 opacity-50"
        style={{
          width: "450px",
          height: "600px",
          background: "radial-gradient(ellipse at center, #e2dfdc 50%, transparent 100%)",
          borderRadius: "50%",
          transform: "rotate(-20deg)",
        }}
      />
      <div
        className="pointer-events-none absolute -right-32 bottom-0 opacity-50"
        style={{
          width: "450px",
          height: "600px",
          background: "radial-gradient(ellipse at center, #e2dfdc 50%, transparent 100%)",
          borderRadius: "50%",
          transform: "rotate(20deg)",
        }}
      />

      <div
        ref={containerRef}
        className="relative z-10 px-8 md:px-14 lg:px-20 pt-16 pb-20 max-w-6xl mx-auto w-full"
      >
        {/* Top Header Row */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <span
              className="inline-block rounded-sm"
              style={{ width: "12px", height: "12px", background: "#e84d2b", flexShrink: 0 }}
            />
            <span className="text-sm font-medium" style={{ color: "#333" }}>
              Hey, Just An Intro
            </span>
          </div>

          <span className="text-sm font-medium" style={{ color: "#aaa" }}>
            +
          </span>
        </div>

        {/* Divider with + */}
        <div className="relative flex items-center mb-14">
          <div className="flex-1 h-px" style={{ background: "#d8d5d1" }} />
          <span className="mx-4 text-sm" style={{ color: "#aaa" }}>+</span>
          <div className="flex-1 h-px" style={{ background: "#d8d5d1" }} />
        </div>

        {/* Main Smooth Word Reveal Heading */}
        <div className="py-6 mb-12">
          <h2
            className="font-serif font-bold leading-[1.28] tracking-tight text-center select-none"
            style={{
              fontSize: "clamp(2rem, 4.5vw, 3.6rem)",
              maxWidth: "960px",
              margin: "0 auto",
            }}
          >
            {WORDS.map((word, idx) => (
              <span
                key={idx}
                ref={(el) => {
                  if (el) wordsRef.current[idx] = el;
                }}
                className="inline-block mr-[0.28em] transition-colors duration-150"
                style={{
                  opacity: 0.15,
                  color: "#999999",
                  willChange: "opacity, color",
                }}
              >
                {word}
              </span>
            ))}
            <sup style={{ color: "#111", fontSize: "0.4em", verticalAlign: "super" }}>
              ®
            </sup>
          </h2>
        </div>

        {/* CTA Button */}
        <div ref={ctaRef} className="flex justify-center mb-16">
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
              Get in touch
            </span>
          </a>
        </div>

        {/* Divider */}
        <div className="h-px mb-14" style={{ background: "#d8d5d1" }} />

        {/* Two-column text */}
        <div ref={colsRef} className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16">
          <div>
            <h3 className="font-bold mb-3 text-base" style={{ color: "#111" }}>
              What I&apos;ve Built
            </h3>
            <p className="leading-relaxed text-sm" style={{ color: "#777", lineHeight: 1.7 }}>
              DevStack, AlgoLedger, and MailSender started as tools I needed myself. Somewhere in there I also interned in cybersecurity at Corizo and in AI/ML at Study2Win — two different disciplines that still shape how I build.
            </p>
          </div>
          <div>
            <h3 className="font-bold mb-3 text-base" style={{ color: "#111" }}>
              Where I Am Now
            </h3>
            <p className="leading-relaxed text-sm" style={{ color: "#777", lineHeight: 1.7 }}>
              I run BellCurve Studio from New Delhi and I&apos;m open to full-time roles, freelance work, or automation projects, remote. Before that, I was President of DevClub and Vice President of SOCS, helping organize Neutron 2.0 and Damru 2.0.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
