"use client";

import type { ReactNode } from "react";

interface TerminalWindowProps {
  title: string;
  children: ReactNode;
}

export default function TerminalWindow({ title, children }: TerminalWindowProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#0b0b0d] overflow-hidden h-full flex flex-col">
      {/* macOS-style terminal chrome */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-white/10 bg-[#1c1c1e]">
        <div className="flex gap-1.5 shrink-0">
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: "#ff5f56" }} />
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: "#ffbd2e" }} />
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: "#27c93f" }} />
        </div>
        <div className="flex-1 flex justify-center">
          <span className="text-[11px] font-mono text-white/40 truncate">{title}</span>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col min-h-[220px] font-mono text-[12px] leading-relaxed text-white/80 overflow-hidden whitespace-pre-wrap">
        {children}
      </div>
    </div>
  );
}
