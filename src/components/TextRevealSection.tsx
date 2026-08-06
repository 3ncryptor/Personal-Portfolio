"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "framer-motion";
import { RetracingSvg, ARROW_ELEMENTS } from "@/components/RetracingSvg";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

type Token = { text: string; color?: string; bold?: boolean };

const COLOR = {
  key: "#0f0f0f",
  str: "#333333",
  punct: "#8a8a8a",
  keyword: "#e84d2b",
  base: "#222222",
};

const INDENT = "    ";
const FIELD_WIDTH = 10;
const STACK_KEY_WIDTH = 9;

function padKey(key: string): string {
  return " ".repeat(Math.max(0, FIELD_WIDTH - key.length));
}

function padStackKey(key: string): string {
  return " ".repeat(Math.max(0, STACK_KEY_WIDTH - key.length));
}

function field(key: string, value: string): Token[] {
  return [
    { text: INDENT },
    { text: key, color: COLOR.key, bold: true },
    { text: `${padKey(key)} = `, color: COLOR.punct },
    { text: `"${value}"`, color: COLOR.str },
  ];
}

function openCollection(key: string, bracket: "[" | "{"): Token[] {
  return [
    { text: INDENT },
    { text: key, color: COLOR.key, bold: true },
    { text: `${padKey(key)} = `, color: COLOR.punct },
    { text: bracket, color: COLOR.punct },
  ];
}

function closeCollection(bracket: "]" | "}"): Token[] {
  return [{ text: INDENT }, { text: bracket, color: COLOR.punct }];
}

function listItem(value: string): Token[] {
  return [
    { text: INDENT + INDENT },
    { text: `"${value}"`, color: COLOR.str },
    { text: ",", color: COLOR.punct },
  ];
}

function inlineList(items: string[]): Token[] {
  const tokens: Token[] = [{ text: "[", color: COLOR.punct }];
  items.forEach((item, i) => {
    tokens.push({ text: `"${item}"`, color: COLOR.str });
    if (i < items.length - 1) tokens.push({ text: ", ", color: COLOR.punct });
  });
  tokens.push({ text: "]", color: COLOR.punct });
  return tokens;
}

function dictEntry(key: string, items: string[]): Token[] {
  return [
    { text: INDENT + INDENT },
    { text: `"${key}"`, color: COLOR.str },
    { text: `${padStackKey(key)}: `, color: COLOR.punct },
    ...inlineList(items),
    { text: ",", color: COLOR.punct },
  ];
}

function openOneLineList(key: string, items: string[]): Token[] {
  return [
    { text: INDENT },
    { text: key, color: COLOR.key, bold: true },
    { text: `${padKey(key)} = `, color: COLOR.punct },
    ...inlineList(items),
  ];
}

const CODE_LINES: Token[][] = [
  [
    { text: "class ", color: COLOR.keyword, bold: true },
    { text: "Aryan", color: COLOR.keyword, bold: true },
    { text: ":", color: COLOR.punct },
  ],
  field("name", "Aryan Vibhuti"),
  field("location", "New Delhi, India"),
  field("role", "Full-Stack Developer & AI Engineer"),
  field("philosophy", "Don't just ship code. Build systems that hold up."),
  openCollection("currently", "["),
  listItem("Running BellCurve Studio"),
  listItem("Building production-grade full-stack & AI systems"),
  listItem("Going deeper on security and applied ML"),
  closeCollection("]"),
  openCollection("stack", "{"),
  dictEntry("web", ["Next.js", "NestJS", "Express.js", "React", "TypeScript", "Node.js"]),
  dictEntry("ai", ["Python", "TensorFlow", "Pandas", "FastAPI"]),
  dictEntry("data", ["PostgreSQL", "Redis"]),
  dictEntry("infra", ["Docker", "Kubernetes", "Terraform", "Nginx", "AWS", "Cloudflare"]),
  dictEntry("security", ["Linux", "Bash"]),
  dictEntry("exploring", ["Go", "HDL", "AssemblyScript"]),
  closeCollection("}"),
  openOneLineList("open_to", [
    "Open Source",
    "Collaborations",
    "Shipping Cool Ideas",
    "Building Systems That Matter",
  ]),
  field("vibe", "Curious first. Careful always. Ships anyway."),
];

const TOTAL_TOKENS = CODE_LINES.flat().filter((t) => t.text).length;

export default function IntroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const codeRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLSpanElement>(null);
  const tokenRefs = useRef<HTMLSpanElement[]>([]);
  const ctaRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  // Card + CTA entrance — same fade/rise convention as every other section.
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (cardRef.current) {
        gsap.fromTo(
          cardRef.current,
          { opacity: 0, y: reducedMotion ? 0 : 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: "power2.out",
            scrollTrigger: {
              trigger: cardRef.current,
              start: "top 88%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }

      if (ctaRef.current) {
        gsap.fromTo(
          ctaRef.current,
          { opacity: 0, y: reducedMotion ? 0 : 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: "power2.out",
            scrollTrigger: {
              trigger: ctaRef.current,
              start: "top 90%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  // Scroll-scrubbed typewriter reveal of the code card — tied 1:1 to scroll
  // position (not a timer), so it can never be "waited out" or scrolled past
  // mid-type. Token opacity is mutated directly on the DOM (matching the
  // per-frame style-write pattern already used in SpecialtiesSection) rather
  // than through React state, since this runs on every scrub tick.
  useEffect(() => {
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      if (!containerRef.current) return;
      const state = { progress: 0 };

      gsap.to(state, {
        progress: 1,
        ease: "none",
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 65%",
          end: "bottom 45%",
          scrub: 0.4,
        },
        onUpdate: () => {
          const revealCount = Math.round(state.progress * TOTAL_TOKENS);
          const tokens = tokenRefs.current;
          for (let i = 0; i < tokens.length; i++) {
            if (tokens[i]) tokens[i].style.opacity = i < revealCount ? "1" : "0";
          }

          const cursor = cursorRef.current;
          if (!cursor) return;
          if (revealCount === 0) {
            const firstLine = codeRef.current?.firstElementChild;
            if (firstLine) firstLine.insertBefore(cursor, firstLine.firstChild);
          } else {
            const boundary = tokens[revealCount - 1];
            if (boundary) boundary.after(cursor);
          }
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  let tokenCounter = 0;

  return (
    <section
      id="about"
      ref={sectionRef}
      data-nav-theme="light"
      className="relative w-full overflow-hidden"
      style={{ background: "#f0efed" }}
    >
      {/* Decorative background blobs */}
      <div
        className="pointer-events-none absolute -left-32 top-0 opacity-50"
        style={{
          width: "450px",
          height: "600px",
          background: "radial-gradient(ellipse at center, #e2dfdc 50%, transparent 100%)",
          borderRadius: "50%",
          transform: "rotate(-20deg)",
        }}
      />
      <div
        className="pointer-events-none absolute -right-32 bottom-0 opacity-50"
        style={{
          width: "450px",
          height: "600px",
          background: "radial-gradient(ellipse at center, #e2dfdc 50%, transparent 100%)",
          borderRadius: "50%",
          transform: "rotate(20deg)",
        }}
      />

      <div
        ref={containerRef}
        className="relative z-10 px-8 md:px-14 lg:px-20 pt-16 pb-20 max-w-6xl mx-auto w-full"
      >
        {/* Top Header Row */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <span
              className="inline-block rounded-sm"
              style={{ width: "12px", height: "12px", background: "#e84d2b", flexShrink: 0 }}
            />
            <span className="text-sm font-medium" style={{ color: "#333" }}>
              Hey, Just An Intro
            </span>
          </div>

          <span className="text-sm font-medium" style={{ color: "#aaa" }}>
            +
          </span>
        </div>

        {/* Divider with + */}
        <div className="relative flex items-center mb-14">
          <div className="flex-1 h-px" style={{ background: "#d8d5d1" }} />
          <span className="mx-4 text-sm" style={{ color: "#aaa" }}>+</span>
          <div className="flex-1 h-px" style={{ background: "#d8d5d1" }} />
        </div>

        {/* Code block — plain text on the section's own background, no
            editor-window chrome. */}
        <div className="py-6 mb-12">
          <div ref={cardRef} className="w-full">
            <div
              ref={codeRef}
              className="font-mono font-medium text-[13px] sm:text-sm leading-relaxed overflow-x-auto"
              style={{ whiteSpace: "pre" }}
              aria-label="A short bio, written as code"
            >
              {CODE_LINES.map((line, lineIdx) => (
                <div key={lineIdx}>
                  {lineIdx === 0 && !reducedMotion && (
                    <span
                      ref={cursorRef}
                      className="inline-block animate-pulse"
                      style={{
                        width: "0.5em",
                        height: "1.1em",
                        background: "#e84d2b",
                        verticalAlign: "text-bottom",
                      }}
                      aria-hidden="true"
                    />
                  )}
                  {line.map((token, tokenIdx) => {
                    if (!token.text) return null;
                    const idx = tokenCounter++;
                    return (
                      <span
                        key={tokenIdx}
                        ref={(el) => {
                          if (el) tokenRefs.current[idx] = el;
                        }}
                        style={{
                          color: token.color ?? COLOR.base,
                          fontWeight: token.bold ? 700 : undefined,
                          opacity: reducedMotion ? 1 : 0,
                        }}
                      >
                        {token.text}
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CTA Button */}
        <div ref={ctaRef} className="flex justify-center mb-4">
          <a
            href="#contact"
            className="flex items-center gap-0 rounded-full transition-transform duration-300 hover:scale-105 active:scale-[0.97]"
            style={{
              background: "#e8e5e1",
              paddingLeft: "5px",
              paddingRight: "22px",
              paddingTop: "5px",
              paddingBottom: "5px",
            }}
          >
            <span
              className="flex items-center justify-center rounded-full mr-3 flex-shrink-0"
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
            <span className="text-sm font-semibold" style={{ color: "#111" }}>
              Get in touch
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
