"use client";

import { useState } from "react";
import TerminalWindow from "./TerminalWindow";

interface ForecastMockupProps {
  ctaHref: string;
}

const CITIES = ["Delhi", "Mumbai", "Bengaluru"];

type Phase = "idle" | "training" | "done";

export default function ForecastMockup({ ctaHref }: ForecastMockupProps) {
  const [city, setCity] = useState(CITIES[0]);
  const [phase, setPhase] = useState<Phase>("idle");

  const selectCity = (c: string) => {
    setCity(c);
    setPhase("idle");
  };

  const handleRun = () => {
    if (phase === "training") return;
    setPhase("training");
    setTimeout(() => setPhase("done"), 1100);
  };

  const reset = () => setPhase("idle");

  return (
    <TerminalWindow title="zsh — aqi-forecast">
      <p className="text-white/50">$ python cli.py --predict --city {city}</p>

      <div className="flex gap-2 mt-2 mb-1">
        {CITIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => selectCity(c)}
            className="text-[11px] rounded border px-2 py-0.5 transition-colors duration-200"
            style={{
              borderColor: city === c ? "#e05a2b" : "rgba(255,255,255,0.15)",
              color: city === c ? "#fff" : "rgba(255,255,255,0.5)",
            }}
          >
            {c}
          </button>
        ))}
      </div>

      {(phase === "training" || phase === "done") && (
        <div className="mt-2 rounded-md border border-white/20 px-3 py-2 inline-block w-fit">
          <p className="text-white font-bold text-[12px]">AQI Forecast — {city}</p>
        </div>
      )}

      {phase === "training" && (
        <p className="mt-2" style={{ color: "#e05a2b" }}>
          ⠋ Training Random Forest…
        </p>
      )}

      {phase === "done" && (
        <>
          <p className="mt-2" style={{ color: "#27c93f" }}>
            ✓ Model trained in 2.4s
          </p>
          <pre className="mt-2 text-white/80 text-[11.5px] leading-tight">
            {`┏━━━━━━━━┳━━━━━━━┓
┃ Metric ┃ Value ┃
┡━━━━━━━━╇━━━━━━━┩
│ RMSE   │ 4.2   │
│ MAE    │ 3.1   │
│ R²     │ 0.87  │
└────────┴───────┘`}
          </pre>
        </>
      )}

      <div className="mt-auto pt-4">
        {phase !== "done" ? (
          <button
            type="button"
            onClick={handleRun}
            disabled={phase === "training"}
            className="text-[11px] uppercase tracking-widest text-white/40 transition-colors duration-200 hover:text-white disabled:opacity-50"
          >
            {phase === "training" ? "running…" : "▶ run command"}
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
