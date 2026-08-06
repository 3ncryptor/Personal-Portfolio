"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLenis } from "lenis/react";
import { RetracingSvg } from "@/components/RetracingSvg";

const QUICK_LINKS = [
  { label: "Home", href: "#hero" },
  { label: "Selected Works", href: "#work" },
  { label: "All Projects", href: "/projects" },
  { label: "Skills", href: "#skills" },
  { label: "Experience", href: "#experience" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "#contact" },
];

const SOCIAL_LINKS = [
  {
    name: "Twitter / X",
    href: "https://x.com/3ncryptor",
    path: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/aryan-vibhuti/",
    path: "M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z",
  },
  {
    name: "GitHub",
    href: "https://github.com/3ncryptor",
    path: "M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z",
  },
];

export default function Footer() {
  const lenis = useLenis();
  const pathname = usePathname();
  const isHome = pathname === "/";

  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith("#")) {
      e.preventDefault();
      const target = document.querySelector(href);
      if (target instanceof HTMLElement) {
        if (lenis) {
          lenis.scrollTo(target);
        } else {
          target.scrollIntoView({ behavior: "smooth" });
        }
      }
    }
  };

  return (
    <footer
      className="relative w-full bg-black text-white pt-16 pb-8 px-6 md:px-12 z-30 overflow-hidden border-t border-white/10"
      style={{ background: "#000000" }}
    >
      <div className="max-w-7xl mx-auto w-full">
        {/* ── Top 3-column grid ── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-12 border-b border-white/10">
          {/* Brand column */}
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="flex items-center gap-1">
                <span className="w-1 h-5 bg-white rounded-full inline-block" />
                <span className="w-1 h-5 bg-white rounded-full inline-block" />
                <span className="w-1 h-5 bg-white rounded-full inline-block" />
              </div>
              <span className="text-white font-bold text-xl tracking-tight font-sans">
                Aryan Vibhuti
              </span>
            </div>
            <p className="text-sm text-white/50 leading-relaxed max-w-xs">
              Full-stack developer and AI engineer building production systems, security-minded
              infrastructure, and automations — based in New Delhi, open to remote work.
            </p>
          </div>

          {/* Quick Links column */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-white/40 mb-4">
              Quick Links
            </h4>
            <ul className="flex flex-col gap-2.5">
              {QUICK_LINKS.map((link) => {
                const isHash = link.href.startsWith("#");
                if (isHash && !isHome) {
                  // Not on the homepage — the target id doesn't exist here,
                  // so navigate home and land on the section directly.
                  return (
                    <li key={link.label}>
                      <Link
                        href={`/${link.href}`}
                        className="text-sm text-white/70 hover:text-white transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  );
                }
                if (isHash) {
                  return (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        onClick={(e) => handleAnchorClick(e, link.href)}
                        className="text-sm text-white/70 hover:text-white transition-colors"
                      >
                        {link.label}
                      </a>
                    </li>
                  );
                }
                return (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-white/70 hover:text-white transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Get in Touch column */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-white/40 mb-4">
              Get in Touch
            </h4>
            <a
              href="mailto:aryanvibhuti@gmail.com"
              className="text-sm font-medium text-white transition-colors hover:text-[#e84d2b]"
            >
              aryanvibhuti@gmail.com
            </a>
            <p className="text-sm text-white/50 mt-2">New Delhi, India — Remote</p>

            <div className="flex items-center gap-3 mt-5">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  className="flex items-center justify-center w-9 h-9 rounded-full border border-white/15 bg-white/5 text-white/70 transition-[color,border-color,background-color] duration-200 hover:border-white/30 hover:bg-white/10 hover:text-white"
                >
                  <RetracingSvg
                    elements={[
                      [
                        "path",
                        {
                          d: social.path,
                          fillRule: "evenodd",
                          clipRule: "evenodd",
                          fill: "currentColor",
                          key: "glyph",
                        },
                      ],
                    ]}
                    viewBox="0 0 24 24"
                    width={15}
                    height={15}
                    stroke="currentColor"
                    strokeWidth={0.75}
                    trigger="hover"
                  />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* ── Massive Stroked Outline Brand Typography ── */}
        <div className="relative w-full overflow-hidden my-8 pointer-events-none select-none">
          <h1
            className="font-serif font-black tracking-tighter text-center uppercase whitespace-nowrap"
            style={{
              fontSize: "clamp(4.5rem, 12vw, 14rem)",
              color: "transparent",
              WebkitTextStroke: "1px rgba(255, 255, 255, 0.12)",
              lineHeight: 0.85,
            }}
          >
            Aryan Vibhuti
          </h1>
        </div>

        {/* ── Bottom bar ── */}
        <div className="pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-white/50">
          <span>© Aryan Vibhuti {new Date().getFullYear()}. All rights reserved</span>
          <button
            type="button"
            onClick={() =>
              lenis
                ? lenis.scrollTo(0)
                : window.scrollTo({ top: 0, behavior: "smooth" })
            }
            className="hover:text-white transition-colors"
          >
            Back to top
          </button>
        </div>
      </div>
    </footer>
  );
}
