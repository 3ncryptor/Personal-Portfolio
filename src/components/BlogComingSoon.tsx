
"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useReducedMotion } from "framer-motion";
import SiteHeader from "@/components/SiteHeader";
import { RetracingSvg, ARROW_ELEMENTS } from "@/components/RetracingSvg";

export default function BlogComingSoon() {
  const contentRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!contentRef.current) return;
      gsap.fromTo(
        contentRef.current.children,
        { opacity: 0, y: reducedMotion ? 0 : 30 },
        { opacity: 1, y: 0, duration: 0.9, stagger: 0.12, ease: "power3.out" }
      );
    });
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div className="relative w-full min-h-screen bg-black text-white flex flex-col">
      <SiteHeader />

      {/* Centered content */}
      <div className="flex flex-1 items-center justify-center px-6 py-20">
        <div ref={contentRef} className="max-w-2xl text-center">
          <Link
            href="/"
            className="mb-5 flex items-center justify-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white/60 transition-colors hover:text-white"
          >
            ← Back to Home
          </Link>
          <span
            className="mb-5 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest"
            style={{ color: "#e05a2b" }}
          >
            <span className="inline-block h-2 w-2 rounded-full" style={{ background: "#e05a2b" }} />
            Blog
          </span>

          <h1
            className="mb-5 select-none font-serif font-bold leading-tight tracking-tight text-white"
            style={{ fontSize: "clamp(2.5rem, 6vw, 4.5rem)" }}
          >
            Writing, coming soon.
          </h1>

          <p className="mx-auto mb-10 max-w-md text-[15px] font-light leading-relaxed text-white/55">
            I&apos;m putting together a space for process notes, case studies,
            and things I&apos;m learning along the way. Nothing published yet
            &mdash; check back soon, or reach out directly in the meantime.
          </p>

          <Link
            href="/#contact"
            className="inline-flex items-center gap-0 rounded-full transition-transform duration-300 hover:scale-105 active:scale-[0.97]"
            style={{
              background: "#1c1c1e",
              paddingLeft: "5px",
              paddingRight: "22px",
              paddingTop: "5px",
              paddingBottom: "5px",
            }}
          >
            <span
              className="mr-3 flex shrink-0 items-center justify-center rounded-full"
              style={{ background: "#e84d2b", width: "38px", height: "38px" }}
            >
              <RetracingSvg
                elements={ARROW_ELEMENTS}
                viewBox="0 0 14 14"
                width={14}
                height={14}
                stroke="white"
                strokeWidth={1.8}
                trigger="hover"
              />
            </span>
            <span className="text-sm font-semibold text-white">Get in touch</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
