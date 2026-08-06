"use client";

import { useEffect, useRef, useState } from "react";
import TerminalWindow from "./TerminalWindow";

interface SendMockupProps {
  ctaHref: string;
}

const TOTAL = 247;
const DURATION = 1600;
const BAR_WIDTH = 20;

export default function SendMockup({ ctaHref }: SendMockupProps) {
  const [sent, setSent] = useState(0);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleSend = () => {
    if (sending || done) return;
    setSending(true);
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / DURATION);
      setSent(Math.round(progress * TOTAL));
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setSending(false);
        setDone(true);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const reset = () => {
    setSent(0);
    setDone(false);
  };

  const pct = sent / TOTAL;
  const filled = Math.round(pct * BAR_WIDTH);
  const bar = "█".repeat(filled) + "░".repeat(BAR_WIDTH - filled);

  return (
    <TerminalWindow title="zsh — mailsender">
      <p className="text-white/50">
        $ python mailsender.py send --csv contacts.csv --template welcome.html
      </p>

      {(sending || done) && (
        <>
          <p className="mt-2" style={{ color: "#27c93f" }}>
            ✓ OAuth2 token verified
          </p>
          <p className="text-white/60">→ Loaded {TOTAL} recipients from contacts.csv</p>
          <p className="mt-2">
            Sending&nbsp;&nbsp;
            <span style={{ color: "#e05a2b" }}>{bar}</span>
            &nbsp;&nbsp;{Math.round(pct * 100)}%&nbsp;&nbsp;
            <span className="text-white/40">
              ({sent}/{TOTAL})
            </span>
          </p>
        </>
      )}

      {done && (
        <p className="mt-2" style={{ color: "#27c93f" }}>
          ✓ {TOTAL} sent · 0 failed · 2 retried (exponential backoff)
        </p>
      )}

      <div className="mt-auto pt-4">
        {!done ? (
          <button
            type="button"
            onClick={handleSend}
            disabled={sending}
            className="text-[11px] uppercase tracking-widest text-white/40 transition-colors duration-200 hover:text-white disabled:opacity-50"
          >
            {sending ? "running…" : "▶ run command"}
          </button>
        ) : (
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
    </TerminalWindow>
  );
}
