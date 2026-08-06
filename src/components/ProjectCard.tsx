"use client";

import VSCodeMockup from "@/components/ui/mockups/VSCodeMockup";
import ExtensionMockup from "@/components/ui/mockups/ExtensionMockup";
import SendMockup from "@/components/ui/mockups/SendMockup";
import ForecastMockup from "@/components/ui/mockups/ForecastMockup";
import type { Project } from "@/data/projects";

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

interface ProjectCardProps {
  project: Project;
  index: number;
  total: number;
}

export default function ProjectCard({ project, index, total }: ProjectCardProps) {
  const num = String(index + 1).padStart(2, "0");
  const totalLabel = String(total).padStart(2, "0");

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
              {num} / {totalLabel}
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
              className="group text-xs font-medium hover:underline"
              style={{ color: "#333" }}
            >
              GitHub{" "}
              <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">
                →
              </span>
            </a>
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group text-xs font-medium hover:underline"
                style={{ color: "#333" }}
              >
                Live{" "}
                <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">
                  →
                </span>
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
