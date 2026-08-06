"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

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

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (titleRef.current) {
        gsap.fromTo(
          titleRef.current,
          { opacity: 0, y: 30 },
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
            { opacity: 0, y: 24 },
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
            { opacity: 0, scale: 0.9 },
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
  }, []);

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="relative w-full overflow-hidden z-30 bg-black text-white"
      style={{ background: "#000000", padding: "7rem 0" }}
    >
      <div className="mx-auto px-6 md:px-16 lg:px-24" style={{ maxWidth: 1200 }}>
        <div ref={titleRef} className="text-center mb-4">
          <span
            className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-widest uppercase mb-4"
            style={{ color: "#e05a2b" }}
          >
            <span className="inline-block w-2 h-2 rounded-full" style={{ background: "#e05a2b" }} />
            Skills
          </span>
          <h2
            className="font-serif font-bold text-white leading-tight tracking-tight select-none"
            style={{ fontSize: "clamp(2.5rem, 5vw, 4.5rem)" }}
          >
            What I work with
          </h2>
        </div>

        <p className="text-center text-sm text-white/40 mb-16 font-mono">
          {TOTAL_TOOLS} tools across {SKILL_GROUPS.length} domains
        </p>

        <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {SKILL_GROUPS.map((group) => (
            <div
              key={group.title}
              data-skill-group
              className={[
                "rounded-2xl border border-white/10 bg-white/[0.02] p-6",
                "transition-colors duration-300 hover:border-white/20",
                group.span ? "sm:col-span-2 lg:col-span-2" : "",
              ].join(" ")}
            >
              <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-white/40 mb-4">
                {group.title}
              </p>
              <div className="flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <span
                    key={item}
                    data-skill-chip
                    className="text-xs font-mono rounded-full border border-white/15 px-3 py-1.5 text-white/70 transition-all duration-200 hover:border-[#e05a2b] hover:text-white hover:scale-105"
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
