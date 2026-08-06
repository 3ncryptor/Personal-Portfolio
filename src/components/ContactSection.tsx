"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "framer-motion";
import { RetracingSvg, ARROW_ELEMENTS } from "@/components/RetracingSvg";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

type Status = "idle" | "sending" | "success" | "error";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!contentRef.current) return;
      gsap.fromTo(
        contentRef.current,
        { opacity: 0, y: reducedMotion ? 0 : 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: contentRef.current,
            start: "top 85%",
            toggleActions: "play none none reverse",
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    if (!name || !email || !message) {
      setStatus("error");
      setError("Please fill in your name, email, and message.");
      return;
    }
    if (!EMAIL_PATTERN.test(email)) {
      setStatus("error");
      setError("That email doesn't look right.");
      return;
    }

    setStatus("sending");
    setError("");

    // TODO(v2): swap this timeout for a real Server Action that delivers the
    // message (see node_modules/next/dist/docs/01-app/02-guides/server-actions.md
    // for this Next.js version's conventions). This is UI-only for now —
    // nothing is actually sent or stored anywhere yet.
    setTimeout(() => {
      setStatus("success");
      form.reset();
    }, 900);
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="relative w-full overflow-hidden z-30 bg-black text-white"
      style={{ background: "#000000", padding: "7rem 0" }}
    >
      <div className="mx-auto px-6 md:px-16 lg:px-24" style={{ maxWidth: 1200 }}>
        <div ref={contentRef} className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          {/* Left: heading + direct contact */}
          <div>
            <span
              className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-widest uppercase mb-4"
              style={{ color: "#e05a2b" }}
            >
              <span className="inline-block w-2 h-2 rounded-full" style={{ background: "#e05a2b" }} />
              Contact
            </span>
            <h2
              className="font-serif font-bold text-white leading-tight tracking-tight select-none mb-5"
              style={{ fontSize: "clamp(2.2rem, 4.5vw, 3.8rem)" }}
            >
              Let&apos;s build something.
            </h2>
            <p className="text-sm text-white/50 leading-relaxed max-w-sm mb-8">
              Open to full-time roles, freelance builds, and automation work. Tell me what you&apos;re
              working on — I read every message.
            </p>
            <a
              href="mailto:aryanvibhuti@gmail.com"
              className="text-sm font-medium text-white transition-colors hover:text-[#e05a2b]"
            >
              or email me directly → aryanvibhuti@gmail.com
            </a>
          </div>

          {/* Right: form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                name="name"
                type="text"
                placeholder="Your Name"
                required
                className="rounded-xl border border-white/15 bg-white/[0.03] px-4 py-3 text-sm text-white placeholder:text-white/30 outline-none transition-colors duration-200 focus:border-[#e05a2b] focus-visible:ring-2 focus-visible:ring-[#e05a2b]/50"
              />
              <input
                name="email"
                type="email"
                placeholder="Your Email"
                required
                className="rounded-xl border border-white/15 bg-white/[0.03] px-4 py-3 text-sm text-white placeholder:text-white/30 outline-none transition-colors duration-200 focus:border-[#e05a2b] focus-visible:ring-2 focus-visible:ring-[#e05a2b]/50"
              />
            </div>
            <input
              name="subject"
              type="text"
              placeholder="Subject"
              required
              className="rounded-xl border border-white/15 bg-white/[0.03] px-4 py-3 text-sm text-white placeholder:text-white/30 outline-none transition-colors duration-200 focus:border-[#e05a2b] focus-visible:ring-2 focus-visible:ring-[#e05a2b]/50"
            />
            <textarea
              name="message"
              placeholder="Your Message"
              required
              rows={5}
              className="rounded-xl border border-white/15 bg-white/[0.03] px-4 py-3 text-sm text-white placeholder:text-white/30 outline-none transition-colors duration-200 focus:border-[#e05a2b] focus-visible:ring-2 focus-visible:ring-[#e05a2b]/50 resize-none"
            />

            <button
              type="submit"
              disabled={status === "sending"}
              className="mt-2 inline-flex items-center gap-0 self-start rounded-full bg-white transition-transform duration-300 hover:scale-105 active:scale-[0.97] disabled:opacity-60 disabled:hover:scale-100"
              style={{
                paddingLeft: "5px",
                paddingRight: "22px",
                paddingTop: "5px",
                paddingBottom: "5px",
              }}
            >
              <span
                className="flex items-center justify-center rounded-full mr-3 shrink-0"
                style={{ background: "#e84d2b", width: "34px", height: "34px" }}
              >
                <RetracingSvg
                  elements={ARROW_ELEMENTS}
                  viewBox="0 0 14 14"
                  width={13}
                  height={13}
                  stroke="white"
                  strokeWidth={1.8}
                  trigger="hover"
                />
              </span>
              <span className="text-sm font-semibold text-black">
                {status === "sending" ? "Sending…" : "Send Message"}
              </span>
            </button>

            {status === "success" && (
              <p className="text-sm" style={{ color: "#4ade80" }}>
                Got it — thanks for reaching out.
              </p>
            )}
            {status === "error" && (
              <p className="text-sm" style={{ color: "#e05a2b" }}>
                {error}
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
