"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { useLenis } from "lenis/react";
import { useReducedMotion } from "framer-motion";
import { RetracingSvg, ARROW_ELEMENTS } from "@/components/RetracingSvg";

interface NavigationOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

const navLinks = [
  { name: "Home", href: "#hero" },
  { name: "Selected Works", href: "#work" },
  { name: "All Projects", href: "/projects" },
  { name: "Our Process", href: "#process" },
  { name: "Specialties", href: "#specialties" },
  { name: "Skills", href: "#skills" },
  { name: "Experience", href: "#experience" },
  { name: "Blog", href: "/blog" },
  { name: "Contact", href: "#contact" },
];

const socialLinks = [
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

export default function NavigationOverlay({ isOpen, onClose }: NavigationOverlayProps) {
  const lenis = useLenis();
  const pathname = usePathname();
  const isHome = pathname === "/";
  const overlayRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const linksRef = useRef<HTMLUListElement>(null);
  const infoRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  // Always restore body overflow on unmount (safety net)
  useEffect(() => {
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay) return;

    if (isOpen) {
      // Prevent body scroll when menu is open
      document.body.style.overflow = "hidden";

      const ctx = gsap.context(() => {
        // Overlay slides in from the right
        gsap.to(overlay, {
          x: "0%",
          duration: 0.5,
          ease: "power4.inOut",
        });

        // Animate Nav Links stagger up
        if (linksRef.current) {
          gsap.fromTo(
            linksRef.current.children,
            { y: reducedMotion ? 0 : 50, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.6,
              stagger: 0.06,
              ease: "power3.out",
              delay: 0.3,
            }
          );
        }

        // Animate Side Info / Socials
        if (infoRef.current) {
          gsap.fromTo(
            infoRef.current,
            { y: reducedMotion ? 0 : 30, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.6,
              ease: "power3.out",
              delay: 0.45,
            }
          );
        }
      });

      return () => ctx.revert();
    } else {
      document.body.style.overflow = "";

      gsap.to(overlay, {
        x: "100%",
        duration: 0.45,
        ease: "power4.inOut",
      });
    }
  }, [isOpen, reducedMotion]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith("#")) {
      e.preventDefault();
      onClose();
      const target = document.querySelector(href);
      if (target instanceof HTMLElement) {
        setTimeout(() => {
          if (lenis) {
            lenis.scrollTo(target);
          } else {
            target.scrollIntoView({ behavior: "smooth" });
          }
        }, 400);
      }
    }
  };

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-100 bg-zinc-950 text-white flex flex-col justify-between p-8 md:p-16 transform translate-x-full will-change-transform border-l border-white/10"
    >
      {/* Main Navigation content */}
      <div ref={contentRef} className="grid grid-cols-1 md:grid-cols-12 gap-10 my-auto items-center">
        {/* Left Column: Primary Nav Links */}
        <div className="md:col-span-8">
          <ul ref={linksRef} className="space-y-3 md:space-y-4">
            {navLinks.map((link, idx) => {
              const linkClassName =
                "group inline-flex items-baseline gap-4 font-serif text-4xl sm:text-5xl md:text-6xl font-normal tracking-tight text-white/80 transition-[color,transform] duration-300 hover:text-white hover:translate-x-3";
              const linkContent = (
                <>
                  <span className="text-xs font-sans font-light text-white/30 group-hover:text-amber-400 transition-colors">
                    0{idx + 1}
                  </span>
                  <span>{link.name}</span>
                </>
              );

              const isHash = link.href.startsWith("#");

              return (
                <li key={link.name} className="overflow-hidden">
                  {isHash && isHome ? (
                    <a
                      href={link.href}
                      onClick={(e) => handleLinkClick(e, link.href)}
                      className={linkClassName}
                    >
                      {linkContent}
                    </a>
                  ) : (
                    <Link
                      href={isHash ? `/${link.href}` : link.href}
                      onClick={onClose}
                      className={linkClassName}
                    >
                      {linkContent}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        {/* Right Column: Contact & Social Info */}
        <div ref={infoRef} className="md:col-span-4 flex flex-col gap-8 border-t md:border-t-0 md:border-l border-white/10 pt-8 md:pt-0 md:pl-12">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.2em] text-white/40 uppercase mb-3">
              Get in Touch
            </p>
            <a
              href="mailto:aryanvibhuti@gmail.com"
              className="text-lg font-serif font-medium text-white hover:text-amber-400 transition-colors"
            >
              aryanvibhuti@gmail.com
            </a>
          </div>

          <div>
            <p className="text-[11px] font-semibold tracking-[0.2em] text-white/40 uppercase mb-3">
              Connect
            </p>
            <div className="flex items-center gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  className="flex items-center justify-center w-10 h-10 rounded-full border border-white/15 bg-white/5 text-white/70 transition-[color,border-color,background-color] duration-200 hover:border-white/30 hover:bg-white/10 hover:text-white"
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
                    width={16}
                    height={16}
                    stroke="currentColor"
                    strokeWidth={0.75}
                    trigger="hover"
                  />
                </a>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[11px] font-semibold tracking-[0.2em] text-white/40 uppercase mb-1">
              Location
            </p>
            <p className="text-xs text-white/60">New Delhi, India &mdash; Available Remote</p>
          </div>

          {(() => {
            const contactClassName =
              "mt-2 inline-flex items-center gap-0 self-start rounded-full bg-white transition-transform duration-300 hover:scale-105 active:scale-[0.97]";
            const contactStyle = {
              paddingLeft: "5px",
              paddingRight: "22px",
              paddingTop: "5px",
              paddingBottom: "5px",
            };
            const contactContent = (
              <>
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
                <span className="text-sm font-semibold text-black">Contact Us</span>
              </>
            );

            return isHome ? (
              <a
                href="#contact"
                onClick={(e) => handleLinkClick(e, "#contact")}
                className={contactClassName}
                style={contactStyle}
              >
                {contactContent}
              </a>
            ) : (
              <Link href="/#contact" onClick={onClose} className={contactClassName} style={contactStyle}>
                {contactContent}
              </Link>
            );
          })()}
        </div>
      </div>

      {/* Footer bar inside overlay */}
      <div className="flex items-center justify-between text-xs text-white/40 border-t border-white/10 pt-4">
        <span>Aryan Vibhuti &copy; {new Date().getFullYear()}</span>
        <span>Crafted with Precision</span>
      </div>
    </div>
  );
}
