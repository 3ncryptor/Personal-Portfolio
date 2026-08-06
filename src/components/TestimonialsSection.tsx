"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const INITIAL_TESTIMONIALS = [
  {
    id: 1,
    quote: "Templyo completely changed how I approach building sites in Framer. The templates are not just beautiful, they're actually structured in a way that makes scaling so much easier.",
    name: "Yakoub Kashmiri",
    role: "Marketing Director",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=120&auto=format&fit=crop&crop=face",
  },
  {
    id: 2,
    quote: "I've tried dozens of Framer templates, but Templyo stands out. Everything feels intentional, from the layout to the smallest interactions.",
    name: "Daniel K.",
    role: "Indie Maker",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=120&auto=format&fit=crop&crop=face",
  },
  {
    id: 3,
    quote: "Templyo saved me weeks of work. I was able to launch my landing page in a day, and it still looks fully custom.",
    name: "Mark M.",
    role: "Startup Founder",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=120&auto=format&fit=crop&crop=face",
  },
  {
    id: 4,
    quote: "The quality is insane. Clean structure, smooth animations, and super easy to customize. It feels like a premium product from start to finish.",
    name: "Omar H.",
    role: "Frontend Developer",
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=120&auto=format&fit=crop&crop=face",
  },
];

const ALTERNATE_TESTIMONIALS = [
  {
    id: 5,
    quote: "Aryan's robust architecture and creative animation timelines transformed our digital workflow. Phenomenal collaboration.",
    name: "Zainab Hussain",
    role: "Senior Product Manager",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=120&auto=format&fit=crop&crop=face",
  },
  {
    id: 6,
    quote: "Working with Aryan on canvas scrubbing and real-time scroll triggers was a game-changer for our team's product.",
    name: "Hassan Ali",
    role: "Lead Front-end Architect",
    avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=120&auto=format&fit=crop&crop=face",
  },
  {
    id: 7,
    quote: "The attention to motion design and typography details is unparalleled. Truly a world-class digital craftsman.",
    name: "Briana Patton",
    role: "VP of Design, Northlyte",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=120&auto=format&fit=crop&crop=face",
  },
];

export default function TestimonialsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const cardsContainerRef = useRef<HTMLDivElement>(null);

  const [activeCards, setActiveCards] = useState(INITIAL_TESTIMONIALS);
  const [fadingCardIdx, setFadingCardIdx] = useState<number | null>(null);

  // 1. In-Place 3D Rotation Flip Animation (rotateY: 180deg -> 0deg)
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (titleRef.current) {
        gsap.fromTo(
          titleRef.current,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: {
              trigger: titleRef.current,
              start: "top 88%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }

      if (cardsContainerRef.current) {
        const flipElements = cardsContainerRef.current.querySelectorAll(".flip-card-inner");

        // Set initial back-facing rotation (180deg) in place — cards do NOT move from anywhere
        gsap.set(flipElements, { rotateY: 180 });

        // ScrollTrigger flips cards around Y-axis from back to front smoothly
        gsap.to(flipElements, {
          rotateY: 0,
          duration: 1.3,
          stagger: 0.16,
          ease: "power3.inOut",
          scrollTrigger: {
            trigger: cardsContainerRef.current,
            start: "top 82%",
            toggleActions: "play none none reverse",
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // 2. Random Fade & Dissolve Quote Crossfade
  useEffect(() => {
    const pool = [...INITIAL_TESTIMONIALS, ...ALTERNATE_TESTIMONIALS];

    const interval = setInterval(() => {
      const randomIdx = Math.floor(Math.random() * activeCards.length);
      setFadingCardIdx(randomIdx);

      setTimeout(() => {
        setActiveCards((prev) => {
          const currentIds = prev.map((item) => item.id);
          const unusedPool = pool.filter((item) => !currentIds.includes(item.id));
          if (unusedPool.length === 0) return prev;

          const replacement = unusedPool[Math.floor(Math.random() * unusedPool.length)];
          const next = [...prev];
          next[randomIdx] = replacement;
          return next;
        });

        setTimeout(() => {
          setFadingCardIdx(null);
        }, 80);
      }, 450);
    }, 4500);

    return () => clearInterval(interval);
  }, [activeCards]);

  return (
    <section
      id="testimonials"
      ref={sectionRef}
      className="relative w-full overflow-hidden z-30 bg-black text-white"
      style={{ background: "#000000", padding: "6rem 0 8rem 0" }}
    >
      <div className="mx-auto px-6 md:px-12 lg:px-16 max-w-7xl">
        {/* Top Header */}
        <div ref={titleRef} className="text-center mb-16">
          <span
            className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-widest uppercase mb-4"
            style={{ color: "#e05a2b" }}
          >
            <span className="inline-block w-2 h-2 rounded-full" style={{ background: "#e05a2b" }} />
            Testimonials
          </span>
          <h2
            className="font-serif font-bold text-white leading-tight tracking-tight select-none"
            style={{ fontSize: "clamp(2.5rem, 5vw, 4.5rem)" }}
          >
            What partners say
          </h2>
          <p className="text-white/50 text-[15px] mt-4 max-w-md mx-auto leading-relaxed font-light">
            Feedback from founders, design leaders, and engineering teams collaborating with Aryan Vibhuti.
          </p>
        </div>

        {/* 4-Card Responsive Grid with In-Place 3D Rotation Flip */}
        <div
          ref={cardsContainerRef}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {activeCards.map((item, idx) => {
            const isFading = fadingCardIdx === idx;

            return (
              <div
                key={idx}
                className="testimonial-flip-wrapper relative w-full"
                style={{ perspective: "1200px", minHeight: "380px" }}
              >
                {/* 3D Rotating Inner Card Container */}
                <div
                  className="flip-card-inner relative w-full h-full rounded-3xl"
                  style={{
                    transformStyle: "preserve-3d",
                    minHeight: "380px",
                  }}
                >
                  {/* ── FRONT SIDE (Quote + Author) ── */}
                  <div
                    className="absolute inset-0 rounded-3xl p-7 flex flex-col justify-between shadow-2xl border"
                    style={{
                      background: "#161616",
                      borderColor: "rgba(255,255,255,0.08)",
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                    }}
                  >
                    {/* Dissolving Content Container */}
                    <div
                      className="flex flex-col justify-between h-full transition-all duration-500 ease-in-out"
                      style={{
                        opacity: isFading ? 0 : 1,
                        filter: isFading ? "blur(4px)" : "blur(0px)",
                      }}
                    >
                      {/* Quote Text */}
                      <p
                        className="text-white font-normal leading-relaxed text-[14.5px] select-none"
                        style={{ color: "rgba(255,255,255,0.92)", lineHeight: 1.6 }}
                      >
                        {item.quote}
                      </p>

                      {/* Author Info */}
                      <div className="flex items-center gap-3.5 mt-8 pt-4 border-t border-white/10">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.avatar}
                          alt={item.name}
                          loading="lazy"
                          className="w-11 h-11 rounded-full object-cover border border-white/20 shrink-0"
                          onError={(e) => {
                            const el = e.currentTarget as HTMLImageElement;
                            el.style.display = "none";
                          }}
                        />
                        <div>
                          <h4 className="text-white font-bold text-[14px] leading-tight tracking-tight">
                            {item.name}
                          </h4>
                          <p className="text-white/50 text-[12px] leading-tight mt-0.5 font-medium">
                            {item.role}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* ── BACK SIDE (Minimalist Brand Face before flipping) ── */}
                  <div
                    className="absolute inset-0 rounded-3xl p-7 flex flex-col items-center justify-center border shadow-2xl"
                    style={{
                      background: "#1f1f22",
                      borderColor: "rgba(255,255,255,0.12)",
                      transform: "rotateY(180deg)",
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                    }}
                  >
                    <div
                      className="w-14 h-14 rounded-full border border-white/20 flex items-center justify-center mb-3"
                      style={{ background: "rgba(255,255,255,0.04)" }}
                    >
                      <span className="text-white font-bold text-sm tracking-widest">AV®</span>
                    </div>
                    <span className="text-white/40 text-xs font-mono tracking-widest uppercase">
                      Testimonial 0{idx + 1}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
