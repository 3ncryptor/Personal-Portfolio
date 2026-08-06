"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "framer-motion";
import ProjectCard from "@/components/ProjectCard";
import { getFeaturedProjects } from "@/data/projects";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const projects = getFeaturedProjects();

export default function WorksSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const ctx = gsap.context(() => {
      cardRefs.current.forEach((card) => {
        if (!card) return;
        gsap.fromTo(
          card,
          { opacity: 0, y: reducedMotion ? 0 : 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "top 90%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="work"
      ref={sectionRef}
      data-nav-theme="light"
      className="w-full relative overflow-hidden"
      style={{ background: "#f0efed" }}
    >
      {/* Top divider line with + symbol */}
      <div className="flex items-center px-6 md:px-10 pt-6">
        <div className="flex-1 h-px" style={{ background: "#d5d2cd" }} />
        <span className="mx-4 text-sm" style={{ color: "#aaa" }}>+</span>
        <div className="flex-1 h-px" style={{ background: "#d5d2cd" }} />
      </div>

      {/* Header row (matches Approach Style header UI) */}
      <div className="flex items-center justify-between px-6 md:px-10 py-5">
        <div className="flex items-center gap-2">
          <span
            className="inline-block rounded-sm"
            style={{ width: "12px", height: "12px", background: "#e84d2b", flexShrink: 0 }}
          />
          <span className="text-sm font-medium" style={{ color: "#333" }}>
            Selected Works
          </span>
        </div>
        <span className="text-sm" style={{ color: "#888" }}>
          (AV® — 01)
        </span>
        <span className="text-sm" style={{ color: "#888" }}>
          &copy;{new Date().getFullYear()}
        </span>
      </div>

      {/* Section title + View all CTA */}
      <div className="px-6 md:px-10 pb-6 flex flex-wrap items-center justify-between gap-4">
        <h2
          className="font-serif font-bold leading-tight tracking-tight select-none"
          style={{ fontSize: "clamp(1.8rem, 3.2vw, 3rem)", color: "#111" }}
        >
          Bringing Ideas to Life
        </h2>
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-sm font-medium rounded-full border px-5 py-2 transition-[color,background-color] duration-300 hover:bg-black hover:text-white"
          style={{ borderColor: "#ccc", color: "#333" }}
        >
          View All Projects ↗
        </Link>
      </div>

      {/* Project cards */}
      <div className="px-6 md:px-10 pb-16 flex flex-col gap-6">
        {projects.map((project, i) => (
          <div
            key={project.id}
            ref={(el) => {
              cardRefs.current[i] = el;
            }}
          >
            <ProjectCard project={project} index={i} total={projects.length} />
          </div>
        ))}
      </div>
    </section>
  );
}
