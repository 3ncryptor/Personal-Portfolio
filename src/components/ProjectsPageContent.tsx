"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "framer-motion";
import SiteHeader from "@/components/SiteHeader";
import ProjectCard from "@/components/ProjectCard";
import Footer from "@/components/Footer";
import { getAllProjects } from "@/data/projects";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const projects = getAllProjects();

export default function ProjectsPageContent() {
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
    <>
      <SiteHeader />

      <section
        ref={sectionRef}
        data-nav-theme="light"
        className="w-full relative overflow-hidden"
        style={{ background: "#f0efed" }}
      >
        <div className="pt-10" />

        {/* Top divider line with + symbol */}
        <div className="flex items-center px-6 md:px-10 pt-6">
          <div className="flex-1 h-px" style={{ background: "#d5d2cd" }} />
          <span className="mx-4 text-sm" style={{ color: "#aaa" }}>+</span>
          <div className="flex-1 h-px" style={{ background: "#d5d2cd" }} />
        </div>

        {/* Header row */}
        <div className="flex items-center justify-between px-6 md:px-10 py-5">
          <div className="flex items-center gap-2">
            <span
              className="inline-block rounded-sm"
              style={{ width: "12px", height: "12px", background: "#e84d2b", flexShrink: 0 }}
            />
            <span className="text-sm font-medium" style={{ color: "#333" }}>
              All Projects
            </span>
          </div>
          <span className="text-sm" style={{ color: "#888" }}>
            (AV® — 01)
          </span>
          <span className="text-sm" style={{ color: "#888" }}>
            &copy;{new Date().getFullYear()}
          </span>
        </div>

        {/* Page title */}
        <div className="px-6 md:px-10 pb-10">
          <Link
            href="/"
            className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#888] transition-colors hover:text-black"
          >
            ← Back to Home
          </Link>
          <h1
            className="font-serif font-bold leading-tight tracking-tight select-none"
            style={{ fontSize: "clamp(2.2rem, 4vw, 3.6rem)", color: "#111" }}
          >
            Everything I&apos;ve Built
          </h1>
          <p className="mt-3 text-sm max-w-lg" style={{ color: "#666" }}>
            Open-source tools, experiments, and shipped products — {projects.length} and counting.
          </p>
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

      <Footer />
    </>
  );
}
