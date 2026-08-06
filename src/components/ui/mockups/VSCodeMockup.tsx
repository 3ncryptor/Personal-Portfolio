"use client";

import { useState } from "react";

interface VSCodeMockupProps {
  ctaHref: string;
}

interface Step {
  prompt: string;
  options: string[];
  files: string[];
}

const STEPS: Step[] = [
  { prompt: "Select language", options: ["TypeScript", "Node.js"], files: ["package.json", "tsconfig.json"] },
  { prompt: "Select framework", options: ["NestJS", "Express"], files: ["src/main.ts", "src/app.module.ts"] },
  { prompt: "Select database", options: ["Prisma + Postgres", "Drizzle + Postgres"], files: ["prisma/schema.prisma"] },
];

const FINAL_FILES = [".eslintrc.json", ".husky/", "README.md"];

export default function VSCodeMockup({ ctaHref }: VSCodeMockupProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const done = stepIndex >= STEPS.length;

  const files = [...STEPS.slice(0, stepIndex).flatMap((s) => s.files), ...(done ? FINAL_FILES : [])];

  const pick = (option: string) => {
    setAnswers((a) => [...a, option]);
    setStepIndex((i) => i + 1);
  };

  const reset = () => {
    setStepIndex(0);
    setAnswers([]);
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-[#1e1e1e] overflow-hidden h-full flex flex-col">
      {/* Title bar */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-white/10 bg-[#252526]">
        <div className="flex gap-1.5 shrink-0">
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: "#ff5f56" }} />
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: "#ffbd2e" }} />
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: "#27c93f" }} />
        </div>
        <div className="flex-1 flex justify-center">
          <span className="text-[11px] font-mono text-white/40 truncate">my-app — Visual Studio Code</span>
        </div>
      </div>

      {/* Body: Explorer + Terminal */}
      <div className="flex flex-1 min-h-[240px]">
        {/* Explorer sidebar */}
        <div className="w-2/5 border-r border-white/10 p-3 overflow-hidden" style={{ background: "#1e1e1e" }}>
          <p className="text-[10px] uppercase tracking-wide text-white/30 mb-2 font-mono">Explorer</p>
          <p className="text-[11px] font-mono text-white/70 mb-1.5">▾ my-app</p>
          <ul className="flex flex-col gap-1 pl-3">
            {files.map((f) => (
              <li key={f} className="text-[11px] font-mono text-white/60 animate-fade-in">
                {f}
              </li>
            ))}
          </ul>
        </div>

        {/* Terminal panel */}
        <div className="flex-1 flex flex-col p-3" style={{ background: "#0b0b0d" }}>
          <p className="text-[10px] uppercase tracking-wide text-white/30 mb-2 font-mono">Terminal</p>
          <div className="font-mono text-[11px] text-white/70 flex-1 flex flex-col gap-1.5 overflow-hidden">
            <p className="text-white/50">$ npx create-devstack my-app</p>
            {STEPS.slice(0, stepIndex).map((s, i) => (
              <p key={s.prompt}>
                <span className="text-white/40">? {s.prompt}</span>{" "}
                <span style={{ color: "#e05a2b" }}>❯ {answers[i]}</span>
              </p>
            ))}

            {!done && (
              <div className="mt-1">
                <p className="text-white/40 mb-1">? {STEPS[stepIndex].prompt}</p>
                <div className="flex flex-col gap-0.5 pl-2">
                  {STEPS[stepIndex].options.map((option, oi) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => pick(option)}
                      className="text-left transition-colors duration-150 hover:text-white"
                      style={{ color: oi === 0 ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.5)" }}
                    >
                      {oi === 0 ? "❯ " : "  "}
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {done && (
              <p className="mt-1" style={{ color: "#27c93f" }}>
                ✓ Project scaffolded in 3.8s
              </p>
            )}
          </div>

          <div className="mt-auto pt-3">
            {done && (
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={reset}
                  className="text-[11px] uppercase tracking-widest text-white/40 transition-colors duration-200 hover:text-white"
                >
                  ↺ run again
                </button>
                <a
                  href={ctaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] uppercase tracking-widest transition-colors duration-200 hover:text-white"
                  style={{ color: "#e05a2b" }}
                >
                  View real project →
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
