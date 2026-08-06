"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const WORDS = [
  "Web Apps",
  "APIs",
  "AI Agents",
  "Secure Systems",
  "Dashboards",
  "Architectures",
  "Pipelines",
  "Automations",
  "Products",
];

const ITEM_H = 72; // px per word slot
const TRACK_WORDS = [...WORDS, ...WORDS, ...WORDS];
const ONE_SET_H = WORDS.length * ITEM_H;

export default function SpecialtiesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!sectionRef.current || !trackRef.current) return;

      // Per-frame opacity & scale calculation for center word highlight —
      // hung off the SAME scrubbed tween's onUpdate (fires only while this
      // section is actually in the active scroll range) instead of a
      // standalone gsap.ticker, which would otherwise run forever for the
      // lifetime of the page regardless of scroll position.
      const updateOpacity = () => {
        const strip = stripRef.current;
        const track = trackRef.current;
        if (!strip || !track) return;

        const items = track.querySelectorAll<HTMLElement>("[data-word]");
        const sRect = strip.getBoundingClientRect();
        const center = sRect.top + sRect.height / 2;

        items.forEach((el) => {
          const eRect = el.getBoundingClientRect();
          const elMid = eRect.top + eRect.height / 2;
          const dist = Math.abs(elMid - center);
          const maxDist = sRect.height * 0.45;
          const t = Math.min(dist / maxDist, 1);

          // Smooth cubic curve: center word is 100% white, surrounding fade out
          const ease = t * t * (3 - 2 * t);
          el.style.opacity = String(1 - ease * 0.85);
          el.style.color = ease < 0.3 ? "#ffffff" : "rgba(255,255,255,0.3)";
          el.style.transform = `scale(${1 - ease * 0.08})`;
        });
      };

      // 2. Scroll-Driven Right-Side Word Track (moves in direct sync with user's scroll speed)
      gsap.set(trackRef.current, { y: 0 });

      gsap.fromTo(
        trackRef.current,
        { y: 0 },
        {
          y: -ONE_SET_H,
          ease: "none",
          onUpdate: updateOpacity,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.5, // Eased scrub matching scroll speed & velocity
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="specialties"
      ref={sectionRef}
      className="relative w-full z-30 overflow-hidden bg-black text-white"
      style={{ background: "#000000", minHeight: "85vh" }}
    >
      {/* ── Centered two-column layout ── */}
      <div
        className="mx-auto flex items-center justify-center h-full min-h-[85vh]"
        style={{ maxWidth: 900, padding: "0 1.5rem" }}
      >
        {/* LEFT — "We Design" */}
        <div
          className="flex-shrink-0 flex items-center justify-end pr-10"
          style={{ width: "44%" }}
        >
          <h2
            ref={headingRef}
            className="font-serif font-bold tracking-tight leading-tight select-none text-right text-white"
            style={{ fontSize: "clamp(1.9rem, 3.6vw, 3.4rem)", color: "#ffffff" }}
          >
            We Build
          </h2>
        </div>

        {/* RIGHT — Scroll-driven word strip */}
        <div
          ref={stripRef}
          className="relative overflow-hidden select-none"
          style={{
            width: "56%",
            height: ITEM_H * 7,
            maskImage:
              "linear-gradient(to bottom, transparent 0%, black 20%, black 80%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 0%, black 20%, black 80%, transparent 100%)",
          }}
        >
          {/* Scroll-linked track */}
          <div ref={trackRef} className="will-change-transform">
            {TRACK_WORDS.map((word, i) => (
              <div
                key={i}
                data-word="true"
                className="flex items-center transition-colors duration-200 will-change-transform"
                style={{
                  height: ITEM_H,
                  fontSize: "clamp(1.9rem, 3.6vw, 3.4rem)",
                  fontFamily: "var(--font-serif)",
                  fontWeight: 700,
                  lineHeight: 1.1,
                  color: "#ffffff",
                  opacity: 0.15,
                  transformOrigin: "center left",
                  paddingLeft: "0.15rem",
                }}
              >
                {word}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
