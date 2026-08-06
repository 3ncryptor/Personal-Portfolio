"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "framer-motion";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const EXPERIENCE = [
  {
    period: "Present",
    role: "Founder",
    org: "BellCurve Studio",
    note: "Building a tech solutions agency.",
  },
  {
    period: "2024 – Present",
    role: "President",
    org: "DevClub",
    note: "Executive → Vice President → President.",
  },
  {
    period: "2026",
    role: "AI/ML Intern",
    org: "Study2Win Pvt. Ltd.",
    note: "Automations and full-stack builds.",
  },
  {
    period: "2024 – 2025",
    role: "Vice President",
    org: "Society of Cyber Security (SOCS)",
  },
  {
    period: "2025",
    role: "Head, Events Dept",
    org: "Damru 2.0 — Cultural Fest",
  },
  {
    period: "2024",
    role: "Cybersecurity Intern",
    org: "Corizo",
  },
  {
    period: "2024",
    role: "Head, Tech Dept",
    org: "Neutron 2.0 — Tech Fest",
  },
];

export default function ExperienceSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (titleRef.current) {
        gsap.fromTo(
          titleRef.current,
          { opacity: 0, y: reducedMotion ? 0 : 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: {
              trigger: titleRef.current,
              start: "top 88%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }

      if (listRef.current) {
        const rows = listRef.current.querySelectorAll("[data-experience-row]");
        rows.forEach((row) => {
          gsap.fromTo(
            row,
            { opacity: 0, y: reducedMotion ? 0 : 20 },
            {
              opacity: 1,
              y: 0,
              duration: 0.7,
              ease: "power2.out",
              scrollTrigger: {
                trigger: row,
                start: "top 88%",
                toggleActions: "play none none reverse",
              },
            }
          );
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="relative w-full overflow-hidden z-30 bg-black text-white"
      style={{ background: "#000000", padding: "7rem 0" }}
    >
      <div className="mx-auto px-6 md:px-12 lg:px-16" style={{ maxWidth: 900 }}>
        <div ref={titleRef} className="text-center mb-16">
          <span
            className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-widest uppercase mb-4"
            style={{ color: "#e05a2b" }}
          >
            <span className="inline-block w-2 h-2 rounded-full" style={{ background: "#e05a2b" }} />
            Experience
          </span>
          <h2
            className="font-serif font-bold text-white leading-tight tracking-tight select-none"
            style={{ fontSize: "clamp(2.5rem, 5vw, 4.5rem)" }}
          >
            Where I&apos;ve led, built, and shipped.
          </h2>
        </div>

        <div ref={listRef} className="flex flex-col">
          {EXPERIENCE.map((entry, i) => (
            <div
              key={`${entry.period}-${entry.role}`}
              data-experience-row
              className="group flex flex-col md:flex-row md:items-baseline justify-between gap-2 md:gap-6 py-6 px-4 -mx-4 rounded-xl transition-colors duration-300 hover:bg-white/[0.04]"
              style={{ borderTop: i === 0 ? "none" : "1px solid rgba(255,255,255,0.1)" }}
            >
              <div className="flex flex-col md:flex-row md:items-baseline gap-2 md:gap-6 transition-transform duration-300 group-hover:translate-x-1.5">
                <span className="font-mono text-xs text-white/40 md:w-32 shrink-0 transition-colors duration-300 group-hover:text-[#e05a2b]">
                  {entry.period}
                </span>
                <div>
                  <h3 className="font-serif font-bold text-white text-lg transition-colors duration-300 group-hover:text-[#e05a2b]">
                    {entry.role}
                  </h3>
                  <p className="text-sm text-white/50 transition-colors duration-300 group-hover:text-white/75">
                    {entry.org}
                  </p>
                </div>
              </div>
              {entry.note && (
                <p className="text-xs text-white/40 md:max-w-xs md:text-right transition-colors duration-300 group-hover:text-white/60">
                  {entry.note}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
