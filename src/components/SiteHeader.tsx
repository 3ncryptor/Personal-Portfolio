"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import NavigationOverlay from "@/components/NavigationOverlay";
import TypewriterWordmark from "@/components/TypewriterWordmark";
import { TRACE_PATH } from "@/components/LogoTraceIcon";
import {
  RetracingSvg,
  HAMBURGER_ELEMENTS,
  CLOSE_ELEMENTS,
  DRAW_IN,
} from "@/components/RetracingSvg";

// Detection band sits right where the fixed header lives, not the viewport
// center — the logo should flip the instant a light section reaches the top,
// not once it's already scrolled halfway up the screen.
const NAV_THEME_ROOT_MARGIN = "-88px 0px -80% 0px";

function HamburgerIcon() {
  return (
    <RetracingSvg
      elements={HAMBURGER_ELEMENTS}
      strokeWidth={2}
      className="size-3.5"
      trigger="mount"
      animation={DRAW_IN}
    />
  );
}

function CloseIcon() {
  return (
    <RetracingSvg
      elements={CLOSE_ELEMENTS}
      strokeWidth={2}
      className="size-3.5"
      trigger="mount"
      animation={DRAW_IN}
    />
  );
}

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const pathname = usePathname();

  useEffect(() => {
    const lightSections = Array.from(
      document.querySelectorAll<HTMLElement>('[data-nav-theme="light"]')
    );
    if (!lightSections.length) {
      const frame = requestAnimationFrame(() => setTheme("dark"));
      return () => cancelAnimationFrame(frame);
    }

    const intersecting = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) intersecting.add(entry.target);
          else intersecting.delete(entry.target);
        });
        setTheme(intersecting.size > 0 ? "light" : "dark");
      },
      { rootMargin: NAV_THEME_ROOT_MARGIN, threshold: 0 }
    );
    lightSections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);

  const isLight = theme === "light";

  return (
    <>
      <nav className="fixed top-0 inset-x-0 z-[110] flex w-full items-center justify-between px-8 py-6 md:px-12 md:py-7">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            aria-label="Aryan Vibhuti — Home"
            className={`flex items-center gap-3 select-none transition-colors duration-100 ${
              isLight ? "text-black" : "text-white"
            }`}
          >
            <svg
              viewBox="0 0 313 325"
              className="h-6 w-auto"
              fill="currentColor"
              aria-hidden="true"
            >
              <g transform="translate(0,325) scale(0.1,-0.1)">
                <path d={TRACE_PATH} />
              </g>
            </svg>
            <span
              className={`h-5 w-px transition-colors duration-100 ${
                isLight ? "bg-black/25" : "bg-white/25"
              }`}
              aria-hidden="true"
            />
            <TypewriterWordmark className="hidden sm:inline-flex" />
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="flex items-center gap-2 rounded-full border border-white/25 bg-black/30 px-5 py-2 text-white backdrop-blur-md transition duration-300 hover:bg-black/50 active:scale-[0.97]"
          >
            <span className="text-xs font-semibold uppercase tracking-wider">
              {menuOpen ? "Close" : "Menu"}
            </span>
            {menuOpen ? <CloseIcon /> : <HamburgerIcon />}
          </button>
        </div>
      </nav>

      <NavigationOverlay isOpen={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
