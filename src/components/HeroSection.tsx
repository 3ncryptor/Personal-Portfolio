"use client";

import { useEffect, useRef, useState } from "react";
import NavigationOverlay from "@/components/NavigationOverlay";

export default function HeroSection() {
  const heroRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const boltRef = useRef<SVGSVGElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);

  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const hero = heroRef.current;
    const canvas = canvasRef.current;
    const flash = flashRef.current;
    const bolt = boltRef.current;
    const hint = hintRef.current;
    if (!hero || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const DPR = Math.min(window.devicePixelRatio || 1, 2);
    let HEAD_RADIUS = 90;
    const OVERLAY = "rgba(0,0,0,0.15)";

    let isHovering = false;
    let hoverTimeout: NodeJS.Timeout;
    let revealOpacity = 0.0;
    let currentSpeed = 0;
    let smoothSpeed = 0;
    const mouse = { x: -9999, y: -9999 };
    const smooth = { x: -9999, y: -9999 };
    const parallax = { x: 0, y: 0 };
    const trail: { x: number; y: number; life: number; rMult: number }[] = [];
    let animFrameId: number;

    const bottom = new Image();
    const top = new Image();
    top.src = "https://images.alphacoders.com/134/1347144.png";
    bottom.src =
      "https://4kwallpapers.com/images/wallpapers/marvels-spider-man--11990.jpeg";

    const off = document.createElement("canvas");
    const offc = off.getContext("2d");

    function cover(img: HTMLImageElement, cw: number, ch: number) {
      const ir = img.width && img.height ? img.width / img.height : 16 / 9;
      const cr = cw / ch;
      let w: number, h: number, x: number, y: number;
      if (ir > cr) {
        h = ch;
        w = ch * ir;
        x = (cw - w) / 2;
        y = 0;
      } else {
        w = cw;
        h = cw / ir;
        x = 0;
        y = (ch - h) / 2;
      }
      return [x, y, w, h];
    }

    function resize() {
      if (!hero || !canvas || !offc) return;
      const w = hero.offsetWidth;
      const h = hero.offsetHeight;
      canvas.width = w * DPR;
      canvas.height = h * DPR;
      off.width = w * DPR;
      off.height = h * DPR;
      ctx?.setTransform(DPR, 0, 0, DPR, 0, 0);
      offc.setTransform(DPR, 0, 0, DPR, 0, 0);
      HEAD_RADIUS = Math.max(70, Math.min(w, h) * 0.14);
    }
    resize();
    window.addEventListener("resize", resize);

    const onMouseMove = (e: MouseEvent) => {
      const r = hero.getBoundingClientRect();
      const nx = e.clientX - r.left;
      const ny = e.clientY - r.top;
      if (mouse.x === -9999) {
        smooth.x = nx;
        smooth.y = ny;
      } else {
        const dx = nx - mouse.x;
        const dy = ny - mouse.y;
        currentSpeed = Math.sqrt(dx * dx + dy * dy);
      }
      mouse.x = nx;
      mouse.y = ny;
      isHovering = true;
      if (hint) hint.style.opacity = "0";

      clearTimeout(hoverTimeout);
      hoverTimeout = setTimeout(() => {
        isHovering = false;
      }, 1200);
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!e.touches[0]) return;
      const r = hero.getBoundingClientRect();
      const t = e.touches[0];
      const nx = t.clientX - r.left;
      const ny = t.clientY - r.top;
      if (mouse.x === -9999) {
        smooth.x = nx;
        smooth.y = ny;
      } else {
        const dx = nx - mouse.x;
        const dy = ny - mouse.y;
        currentSpeed = Math.sqrt(dx * dx + dy * dy);
      }
      mouse.x = nx;
      mouse.y = ny;
      isHovering = true;
      if (hint) hint.style.opacity = "0";

      clearTimeout(hoverTimeout);
      hoverTimeout = setTimeout(() => {
        isHovering = false;
      }, 1200);
    };

    const onMouseLeave = () => {
      isHovering = false;
    };

    hero.addEventListener("mousemove", onMouseMove);
    hero.addEventListener("touchmove", onTouchMove, { passive: true });
    hero.addEventListener("mouseleave", onMouseLeave);

    // Pre-rendered high performance soft radial stamp canvas (256x256)
    const stamp = document.createElement("canvas");
    stamp.width = 256;
    stamp.height = 256;
    const sCtx = stamp.getContext("2d");
    if (sCtx) {
      const sg = sCtx.createRadialGradient(128, 128, 0, 128, 128, 128);
      sg.addColorStop(0, "rgba(0,0,0,1.0)");
      sg.addColorStop(0.5, "rgba(0,0,0,0.85)");
      sg.addColorStop(0.8, "rgba(0,0,0,0.35)");
      sg.addColorStop(1, "rgba(0,0,0,0)");
      sCtx.fillStyle = sg;
      sCtx.beginPath();
      sCtx.arc(128, 128, 128, 0, Math.PI * 2);
      sCtx.fill();
    }

    function draw() {
      if (!hero || !ctx || !offc) return;
      const w = hero.offsetWidth;
      const h = hero.offsetHeight;

      // Calculate smooth velocity factor
      smoothSpeed += (currentSpeed - smoothSpeed) * 0.15;
      currentSpeed *= 0.92;

      // Max trail points dynamically scales with movement speed (16 for slow, up to 90 for fast swipes)
      const targetMaxTrail = Math.min(
        90,
        Math.max(16, Math.floor(16 + smoothSpeed * 1.4)),
      );

      const targetPx =
        isHovering && mouse.x !== -9999 ? (mouse.x / w - 0.5) * 28 : 0;
      const targetPy =
        isHovering && mouse.y !== -9999 ? (mouse.y / h - 0.5) * 18 : 0;
      parallax.x += (targetPx - parallax.x) * 0.08;
      parallax.y += (targetPy - parallax.y) * 0.08;

      // Smooth slow fade-in and slow fade-out of the reveal effect
      const targetOpacity = isHovering ? 1.0 : 0.0;
      const lerpSpeed = isHovering ? 0.06 : 0.04;
      revealOpacity += (targetOpacity - revealOpacity) * lerpSpeed;

      if (isHovering) {
        const lerpFactor = Math.min(0.35, 0.14 + smoothSpeed * 0.003);
        smooth.x += (mouse.x - smooth.x) * lerpFactor;
        smooth.y += (mouse.y - smooth.y) * lerpFactor;

        // Dynamic speed multiplier for radius boost during rapid motion
        const speedRadiusMult = 1.0 + Math.min(0.4, smoothSpeed * 0.005);
        trail.unshift({
          x: smooth.x,
          y: smooth.y,
          life: 1.0,
          rMult: speedRadiusMult,
        });

        if (trail.length > targetMaxTrail) {
          trail.length = targetMaxTrail;
        }
      }

      // Lifespan decay slows down during fast movement for an extended trailing ribbon effect
      const activeDecay = Math.max(
        0.006,
        0.022 - Math.min(0.014, smoothSpeed * 0.0004),
      );
      for (let i = 0; i < trail.length; i++) {
        const decay = isHovering ? activeDecay : 0.05;
        trail[i].life -= decay;
      }

      // Remove points that have completely dissolved
      while (trail.length > 0 && trail[trail.length - 1].life <= 0) {
        trail.pop();
      }

      ctx.clearRect(0, 0, w, h);
      const cb = cover(bottom, w, h);
      const BS = 1.1;
      const bw = cb[2] * BS;
      const bh = cb[3] * BS;

      // Draw bottom image with 2D mouse parallax offset
      ctx.drawImage(
        bottom,
        cb[0] + (cb[2] - bw) / 2 + parallax.x,
        cb[1] + (cb[3] - bh) / 2 + parallax.y,
        bw,
        bh,
      );
      ctx.fillStyle = OVERLAY;
      ctx.fillRect(0, 0, w, h);

      // Fast GPU-friendly stamp drawing for speed-responsive feathered reveal trail
      offc.clearRect(0, 0, w, h);
      offc.globalCompositeOperation = "source-over";

      for (let i = 0; i < trail.length; i++) {
        const pt = trail[i];
        if (pt.life <= 0) continue;
        const t = (1 - i / trail.length) * pt.life;
        if (t <= 0) continue;
        const baseR = HEAD_RADIUS * (0.25 + 0.75 * t);
        const r = baseR * (pt.rMult || 1.0);
        const alpha = Math.pow(t, 1.4);

        offc.globalAlpha = alpha;
        offc.drawImage(stamp, pt.x - r, pt.y - r, r * 2, r * 2);
      }
      offc.globalAlpha = 1.0;

      offc.globalCompositeOperation = "source-in";
      const ct = cover(top, w, h);
      const TOP_SHIFT = h * 0.0001;
      offc.drawImage(
        top,
        ct[0] + parallax.x * 1.25,
        ct[1] + TOP_SHIFT + parallax.y * 1.25,
        ct[2],
        ct[3],
      );

      offc.globalCompositeOperation = "source-atop";
      offc.fillStyle = OVERLAY;
      offc.fillRect(0, 0, w, h);

      // Render offscreen canvas with smooth opacity lerp
      if (revealOpacity > 0.001) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, Math.max(0, revealOpacity));
        ctx.drawImage(off, 0, 0, w, h);
        ctx.restore();
      }

      if (trail.length > 0 && trail[0].life > 0 && revealOpacity > 0.001) {
        const head = trail[0];
        const glowAlpha = Math.max(0, head.life) * revealOpacity;
        const glow = ctx.createRadialGradient(
          head.x,
          head.y,
          0,
          head.x,
          head.y,
          HEAD_RADIUS * 1.45,
        );
        glow.addColorStop(0, `rgba(255,235,235,${0.3 * glowAlpha})`);
        glow.addColorStop(0.45, `rgba(230,36,41,${0.16 * glowAlpha})`);
        glow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.beginPath();
        ctx.arc(head.x, head.y, HEAD_RADIUS * 1.45, 0, Math.PI * 2);
        ctx.fillStyle = glow;
        ctx.fill();
      }

      animFrameId = requestAnimationFrame(draw);
    }

    let loaded = 0;
    const onLoad = () => {
      loaded++;
      if (loaded >= 2) {
        draw();
      }
    };

    bottom.onload = onLoad;
    top.onload = onLoad;
    if (bottom.complete && top.complete) {
      draw();
    } else {
      draw();
    }

    let strikeTimeout: NodeJS.Timeout;
    function strike() {
      if (!flash || !bolt) return;
      const power = 0.3 + Math.random() * 0.2; // subtle opacity 0.3-0.5 max
      bolt.style.left = 15 + Math.random() * 60 + "%";
      bolt.style.transform = `scaleX(${
        Math.random() < 0.5 ? -1 : 1
      }) rotate(${Math.random() * 10 - 5}deg)`;

      const flicker = [
        { opacity: 0 },
        { opacity: 0.22 * power },
        { opacity: 0.04 },
        { opacity: 0.18 * power },
        { opacity: 0 },
      ];

      flash.animate(flicker, { duration: 600, easing: "ease-out" });
      bolt.animate(flicker, { duration: 450, easing: "ease-out" });
    }

    function nextStrike() {
      const wait = 6000 + Math.random() * 5000; // Occurs gently every 6-11 seconds
      strikeTimeout = setTimeout(() => {
        strike();
        nextStrike();
      }, wait);
    }

    const firstStrikeTimeout = setTimeout(() => {
      strike();
      nextStrike();
    }, 3000);

    return () => {
      window.removeEventListener("resize", resize);
      hero.removeEventListener("mousemove", onMouseMove);
      hero.removeEventListener("touchmove", onTouchMove);
      hero.removeEventListener("mouseleave", onMouseLeave);
      clearTimeout(hoverTimeout);
      cancelAnimationFrame(animFrameId);
      clearTimeout(strikeTimeout);
      clearTimeout(firstStrikeTimeout);
    };
  }, []);

  return (
    <>
      <div className="hero" id="hero" ref={heroRef}>
        <canvas className="hero-canvas" id="cv" ref={canvasRef} />

        <div className="lightning" id="flash" ref={flashRef} />
        <svg
          className="bolt"
          id="bolt"
          ref={boltRef}
          viewBox="0 0 100 300"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <polyline points="52,0 44,58 60,66 38,132 58,142 30,208 52,220 24,300" />
        </svg>

        <nav className="relative z-50 flex w-full items-center justify-between px-8 py-6 md:px-12 md:py-7">
          <div className="flex items-center">
            <span
              className="text-white font-black tracking-tight select-none"
              style={{
                fontSize: "clamp(1.25rem, 2.2vw, 1.6rem)",
                letterSpacing: "-0.01em",
              }}
            >
              AV
              <sup
                className="ml-0.5 inline-block"
                style={{
                  color: "#e84d2b",
                  fontSize: "0.6em",
                  verticalAlign: "super",
                }}
              >
                *
              </sup>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="group flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2 backdrop-blur-md transition-all duration-300 hover:bg-white hover:text-black"
              aria-label="Menu"
            >
              <span className="text-xs font-semibold uppercase tracking-wider text-white transition-colors group-hover:text-black">
                Menu
              </span>
              <span className="flex flex-col gap-1">
                <span className="h-px w-4 bg-current block" />
                <span className="h-px w-4 bg-current block" />
              </span>
            </button>
          </div>
        </nav>

        <NavigationOverlay isOpen={menuOpen} onClose={() => setMenuOpen(false)} />

        <div className="absolute bottom-6 left-8 z-20 md:left-12 md:bottom-10 pointer-events-none">
          <div className="mb-2">
            <span className="text-white/80 font-medium select-none text-sm md:text-base tracking-wide">
              &copy;{new Date().getFullYear()}
            </span>
          </div>

          <div>
            <h1
              className="font-black leading-none text-white select-none tracking-tighter"
              style={{
                fontSize: "clamp(5.5rem, 15vw, 15rem)",
                letterSpacing: "-0.04em",
                lineHeight: 0.85,
              }}
            >
              Aryan
              <span
                style={{
                  color: "#e84d2b",
                  display: "inline-block",
                  marginLeft: "0.08em",
                  fontSize: "0.65em",
                  verticalAlign: "top",
                  lineHeight: 1,
                  transform: "rotate(12deg)",
                  transformOrigin: "center",
                }}
              >
                *
              </span>
            </h1>
          </div>
        </div>

        <div
          className="absolute bottom-12 right-8 z-20 flex flex-col items-end gap-3 md:right-12 md:bottom-16 pointer-events-none"
          style={{ maxWidth: "260px" }}
        >
          <div
            className="flex items-center justify-center rounded-full border border-white/60 mb-1"
            style={{ width: "48px", height: "48px" }}
          >
            <svg viewBox="0 0 52 52" fill="none" width="36" height="36">
              <circle cx="26" cy="26" r="20" stroke="white" strokeWidth="1.2" />
              <ellipse
                cx="26"
                cy="26"
                rx="10"
                ry="20"
                stroke="white"
                strokeWidth="1.2"
              />
              <path d="M6 26 Q26 18 46 26" stroke="white" strokeWidth="1.2" />
              <path d="M6 26 Q26 34 46 26" stroke="white" strokeWidth="1.2" />
              <text
                x="26"
                y="30"
                textAnchor="middle"
                fill="white"
                fontSize="8"
                fontWeight="700"
                fontFamily="sans-serif"
              >
                AV®
              </text>
            </svg>
          </div>

          <p
            className="text-right text-white/90 leading-snug font-normal select-none"
            style={{
              fontSize: "clamp(0.78rem, 1vw, 0.88rem)",
              letterSpacing: "-0.01em",
            }}
          >
            Hi, I&apos;m Aryan® — a full-stack developer and AI engineer
            based in New Delhi. I build production systems, security-minded
            infrastructure, and the automations that keep them running.
          </p>

          <div
            className="w-2.5 h-2.5 rounded-full"
            style={{ background: "#e84d2b" }}
          />
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 opacity-70 pointer-events-none">
          <span className="text-white text-[10px] tracking-[0.3em] font-semibold uppercase">
            SCROLL
          </span>
          <div className="w-px h-10 bg-white/30 relative overflow-hidden">
            <div
              className="w-full bg-white absolute top-0"
              style={{
                height: "40%",
                animation: "scrollLine 1.8s ease-in-out infinite",
              }}
            />
          </div>
        </div>

        <div className="hint" id="hint" ref={hintRef}>
          &#9656; MOVE ACROSS TO UNMASK THE HERO &#9666;
        </div>
      </div>

      <style jsx>{`
        .hero {
          position: relative;
          width: 100vw;
          height: 100vh;
          overflow: hidden;
          background: #04060c;
        }
        .hero-canvas {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: block;
          z-index: 0;
        }
        .hint {
          position: absolute;
          left: 50%;
          bottom: 24px;
          transform: translateX(-50%);
          z-index: 16;
          font-family: sans-serif;
          font-weight: 500;
          letter-spacing: 0.28em;
          font-size: 13px;
          color: #fff;
          background: rgba(0, 0, 0, 0.45);
          padding: 9px 20px;
          border-radius: 999px;
          pointer-events: none;
          transition: opacity 0.5s;
        }
        .lightning {
          position: absolute;
          inset: 0;
          z-index: 8;
          pointer-events: none;
          opacity: 0;
          background: radial-gradient(
            120% 80% at 50% 0%,
            rgba(226, 236, 255, 0.95),
            rgba(190, 210, 255, 0.55) 45%,
            rgba(140, 170, 255, 0) 75%
          );
          mix-blend-mode: screen;
        }
        .bolt {
          position: absolute;
          top: -2%;
          width: 150px;
          height: 62vh;
          z-index: 9;
          opacity: 0;
          pointer-events: none;
          filter: drop-shadow(0 0 6px #cfe0ff)
            drop-shadow(0 0 18px rgba(150, 190, 255, 0.9));
        }
        .bolt polyline {
          fill: none;
          stroke: #eaf2ff;
          stroke-width: 2.4;
          stroke-linejoin: round;
          stroke-linecap: round;
        }
        @keyframes scrollLine {
          0% {
            transform: translateY(-100%);
            opacity: 1;
          }
          60% {
            transform: translateY(250%);
            opacity: 1;
          }
          61% {
            opacity: 0;
          }
          100% {
            transform: translateY(-100%);
            opacity: 0;
          }
        }
        @media (max-width: 680px) {
          .web {
            width: 170px;
            height: 170px;
          }
        }
      `}</style>
    </>
  );
}
