"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import VSCodeMockup from "@/components/ui/mockups/VSCodeMockup";
import ExtensionMockup from "@/components/ui/mockups/ExtensionMockup";
import SendMockup from "@/components/ui/mockups/SendMockup";
import ForecastMockup from "@/components/ui/mockups/ForecastMockup";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

type MockupVariant = "vscode" | "extension" | "send" | "forecast";

interface Project {
  id: string;
  num: string;
  title: string;
  description: string;
  tags: string[];
  status: string;
  repoUrl: string;
  liveUrl?: string;
  flagship?: boolean;
  variant: MockupVariant;
}

const TOTAL = "04";

const projects: Project[] = [
  {
    id: "devstack",
    num: "01",
    title: "DevStack",
    flagship: true,
    description:
      "A modular, production-grade TypeScript CLI for scaffolding backend projects — a guided wizard, preset and advanced modes, module dependency resolution, and safe file merging.",
    tags: ["TypeScript", "Node.js", "CLI"],
    status: "Open Source · Backend Tooling",
    repoUrl: "https://github.com/3ncryptor/DevStack",
    variant: "vscode",
  },
  {
    id: "algoledger",
    num: "02",
    title: "AlgoLedger",
    description:
      "Auto-converts accepted competitive-programming submissions into a structured, version-controlled GitHub repo — GitHub itself is the database, no backend required.",
    tags: ["TypeScript", "Next.js", "Browser Extension"],
    status: "Live · Open Source",
    repoUrl: "https://github.com/3ncryptor/AlgoLedger",
    liveUrl: "https://algoledger-rouge.vercel.app",
    variant: "extension",
  },
  {
    id: "mailsender",
    num: "03",
    title: "MailSender",
    description:
      "Production-ready bulk email automation CLI — Gmail API, OAuth2 security, a template engine, and fault-tolerant retry logic with exponential backoff.",
    tags: ["Python", "Gmail API", "OAuth2"],
    status: "Open Source · Automation",
    repoUrl: "https://github.com/3ncryptor/MailSender",
    variant: "send",
  },
  {
    id: "aqi-forecast",
    num: "04",
    title: "India AQI Forecasting",
    description:
      "Exploratory analysis and multi-horizon PM2.5 forecasting per city — Random Forest regressors, a time-based train/test split, and a Rich-powered CLI.",
    tags: ["Python", "Pandas", "Rich CLI"],
    status: "Open Source · Data Science",
    repoUrl: "https://github.com/3ncryptor/DVA_Capstone_2",
    variant: "forecast",
  },
];

function ProjectMockupSwitch({ project }: { project: Project }) {
  const ctaHref = project.liveUrl ?? project.repoUrl;
  switch (project.variant) {
    case "vscode":
      return <VSCodeMockup ctaHref={ctaHref} />;
    case "extension":
      return <ExtensionMockup ctaHref={ctaHref} />;
    case "send":
      return <SendMockup ctaHref={ctaHref} />;
    case "forecast":
      return <ForecastMockup ctaHref={ctaHref} />;
    default:
      return null;
  }
}

function ProjectCardBody({ project }: { project: Project }) {
  return (
    <div
      className="project-card grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10 p-6 md:p-8 rounded-2xl border shadow-xl"
      style={{ background: "#f7f6f4", borderColor: "#d5d2cd" }}
    >
      {/* Left: project meta */}
      <div className="flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <span className="text-xs font-mono tracking-widest" style={{ color: "#aaa" }}>
              {project.num} / {TOTAL}
            </span>
            {project.flagship && (
              <span
                className="text-[10px] font-semibold uppercase tracking-wide rounded-full px-2 py-0.5"
                style={{ background: "#e84d2b", color: "#fff" }}
              >
                Flagship
              </span>
            )}
          </div>
          <h3
            className="font-serif font-bold mb-2"
            style={{ fontSize: "clamp(1.6rem, 2.6vw, 2.4rem)", color: "#111" }}
          >
            {project.title}
          </h3>
          <p className="text-sm leading-relaxed mb-4" style={{ color: "#666" }}>
            {project.description}
          </p>
          <div className="flex flex-wrap gap-2 mb-6">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="text-[11px] font-mono uppercase tracking-wide rounded-full border px-3 py-1"
                style={{ borderColor: "#ccc", color: "#555" }}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-4" style={{ borderTop: "1px solid #e0ddd8" }}>
          <span className="text-xs" style={{ color: "#888" }}>
            {project.status}
          </span>
          <div className="flex items-center gap-4">
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium hover:underline"
              style={{ color: "#333" }}
            >
              GitHub →
            </a>
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium hover:underline"
                style={{ color: "#333" }}
              >
                Live →
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Right: interactive mockup */}
      <ProjectMockupSwitch project={project} />
    </div>
  );
}

export default function WorksSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      cardRefs.current.forEach((card) => {
        if (!card) return;
        gsap.fromTo(
          card,
          { opacity: 0, y: 40 },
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
  }, []);

  return (
    <section
      id="work"
      ref={sectionRef}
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

      {/* Section title */}
      <div className="px-6 md:px-10 pb-6">
        <h2
          className="font-serif font-bold leading-tight tracking-tight select-none"
          style={{ fontSize: "clamp(1.8rem, 3.2vw, 3rem)", color: "#111" }}
        >
          Bringing Ideas to Life
        </h2>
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
            <ProjectCardBody project={project} />
          </div>
        ))}
      </div>
    </section>
  );
}
