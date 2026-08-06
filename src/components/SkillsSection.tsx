"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "framer-motion";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const SKILL_GROUPS = [
  {
    title: "Web & Backend",
    span: true,
    items: ["Next.js", "NestJS", "Express.js", "React", "TypeScript", "Node.js"],
  },
  {
    title: "AI & Data",
    span: false,
    items: ["Python", "TensorFlow", "Pandas", "FastAPI"],
  },
  {
    title: "Security & Systems",
    span: false,
    items: ["Linux", "Bash"],
  },
  {
    title: "DevOps & Infra",
    span: true,
    items: ["Docker", "Kubernetes", "Terraform", "Nginx", "AWS", "Cloudflare"],
  },
  {
    title: "Databases",
    span: false,
    items: ["PostgreSQL", "Redis"],
  },
  {
    title: "Currently Exploring",
    span: true,
    items: ["Go", "HDL", "AssemblyScript", "ML Math Foundations"],
  },
];

const TOTAL_TOOLS = SKILL_GROUPS.reduce((sum, g) => sum + g.items.length, 0);

export default function SkillsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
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

      if (gridRef.current) {
        const groups = gridRef.current.querySelectorAll("[data-skill-group]");
        groups.forEach((group) => {
          gsap.fromTo(
            group,
            { opacity: 0, y: reducedMotion ? 0 : 24 },
            {
              opacity: 1,
              y: 0,
              duration: 0.7,
              ease: "power2.out",
              scrollTrigger: {
                trigger: group,
                start: "top 88%",
                toggleActions: "play none none reverse",
              },
            }
          );

          const chips = group.querySelectorAll("[data-skill-chip]");
          gsap.fromTo(
            chips,
            { opacity: 0, scale: reducedMotion ? 1 : 0.9 },
            {
              opacity: 1,
              scale: 1,
              duration: 0.4,
              stagger: 0.04,
              ease: "back.out(1.7)",
              scrollTrigger: {
                trigger: group,
                start: "top 85%",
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
      id="skills"
      ref={sectionRef}
      data-nav-theme="light"
      className="relative w-full overflow-hidden z-30 text-black"
      style={{ background: "#f0efed", padding: "7rem 0" }}
    >
      <div className="mx-auto px-6 md:px-16 lg:px-24" style={{ maxWidth: 1200 }}>
        <div ref={titleRef} className="text-center mb-4">
          <span
            className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-widest uppercase mb-4"
            style={{ color: "#e84d2b" }}
          >
            <span className="inline-block w-2 h-2 rounded-full" style={{ background: "#e84d2b" }} />
            Skills
          </span>
          <h2
            className="font-serif font-bold leading-tight tracking-tight select-none"
            style={{ fontSize: "clamp(2.5rem, 5vw, 4.5rem)", color: "#111" }}
          >
            What I work with
          </h2>
        </div>

        <p className="text-center text-sm mb-16 font-mono" style={{ color: "#888" }}>
          {TOTAL_TOOLS} tools across {SKILL_GROUPS.length} domains
        </p>

        <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {SKILL_GROUPS.map((group) => (
            <div
              key={group.title}
              data-skill-group
              className={[
                "rounded-2xl border p-6",
                "transition-colors duration-300",
                group.span ? "sm:col-span-2 lg:col-span-2" : "",
              ].join(" ")}
              style={{ background: "#e8e5e1", borderColor: "#d5d2cd" }}
            >
              <p
                className="font-bold text-sm tracking-[0.02em] mb-4"
                style={{ color: "#111" }}
              >
                {group.title}
              </p>
              <div className="flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <span
                    key={item}
                    data-skill-chip
                    className="text-[11px] font-mono uppercase tracking-wide rounded-full border px-3 py-1 transition-[color,border-color,transform] duration-200 hover:border-[#e84d2b] hover:text-[#111] hover:scale-105"
                    style={{ borderColor: "#ccc", color: "#555" }}
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
