"use client";

import { useState } from "react";
import MockupWindow from "./MockupWindow";

interface ExtensionMockupProps {
  ctaHref: string;
}

export default function ExtensionMockup({ ctaHref }: ExtensionMockupProps) {
  const [pushed, setPushed] = useState(false);
  const [pushing, setPushing] = useState(false);

  const handlePush = () => {
    if (pushed || pushing) return;
    setPushing(true);
    setTimeout(() => {
      setPushing(false);
      setPushed(true);
    }, 900);
  };

  const reset = () => {
    setPushed(false);
    setPushing(false);
  };

  return (
    <MockupWindow url="extension://algoledger">
      <div className="flex-1 flex flex-col gap-4">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-widest text-white/40 mb-2">
            Last Detected Submission
          </p>
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3 flex items-center justify-between gap-3">
            <span className="text-sm text-white/80 truncate">Two Sum</span>
            <span
              className="text-[10px] font-mono uppercase tracking-wide rounded-full px-2 py-0.5 shrink-0"
              style={{ background: "rgba(74,222,128,0.15)", color: "#4ade80" }}
            >
              Accepted
            </span>
          </div>
        </div>

        <div className="mt-auto">
          {!pushed ? (
            <button
              type="button"
              onClick={handlePush}
              disabled={pushing}
              className="w-full text-xs font-mono rounded-full border border-white/15 px-4 py-2 text-white/70 transition-colors duration-200 hover:border-[#e05a2b] hover:text-white disabled:opacity-50"
            >
              {pushing ? "Pushing to GitHub…" : "Push to GitHub"}
            </button>
          ) : (
            <div className="flex flex-col gap-2">
              <p className="text-sm font-mono" style={{ color: "#e05a2b" }}>
                ✓ Synced to repo
              </p>
              <span className="text-[10px] font-mono text-white/30">commit a3f9c2e</span>
              <div className="flex items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={reset}
                  className="text-[11px] font-mono uppercase tracking-widest text-white/40 transition-colors duration-200 hover:text-white"
                >
                  ↺ Run again
                </button>
                <a
                  href={ctaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-mono uppercase tracking-widest transition-colors duration-200 hover:text-white"
                  style={{ color: "#e05a2b" }}
                >
                  View real project →
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </MockupWindow>
  );
}
