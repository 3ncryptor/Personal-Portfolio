"use client";

import type { ReactNode } from "react";

interface MockupWindowProps {
  url: string;
  children: ReactNode;
}

export default function MockupWindow({ url, children }: MockupWindowProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#161616] overflow-hidden h-full flex flex-col">
      {/* Browser chrome */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-white/10">
        <div className="flex gap-1.5 shrink-0">
          <span className="w-2 h-2 rounded-full bg-white/20" />
          <span className="w-2 h-2 rounded-full bg-white/20" />
          <span className="w-2 h-2 rounded-full bg-white/20" />
        </div>
        <div className="flex-1 min-w-0 flex justify-center">
          <span className="inline-block max-w-full truncate rounded-full bg-white/5 border border-white/10 px-3 py-1 text-[11px] font-mono text-white/50">
            {url}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="p-5 flex-1 flex flex-col min-h-[200px]">{children}</div>
    </div>
  );
}
