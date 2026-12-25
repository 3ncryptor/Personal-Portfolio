# Frontend Design & Motion Engineering (`frontend-design`)

A comprehensive, unified frontend engineering skill package synthesizing 25 specialized UI, motion, performance, stability, and cross-platform disciplines into a single cohesive directory.

---

## Coverage (All 25 Disciplines)

### 1. Core Philosophy, Taste & Apple Fluid Design (`references/philosophy/`)
- **`design-engineering.md`** *(from `emil-design-eng`)* — Design engineering craft, frequency & purpose gates, custom curves, clip-path patterns, 3D transforms, blur masking, debugging, and Sonner component principles.
- **`apple-fluid-interfaces.md`** *(from `apple-design`)* — WWDC *Designing Fluid Interfaces* translated for the web: pointer-down response, 1:1 tracking, interruptibility, Apple damping/response springs, velocity handoff, exponential momentum projection, rubber-banding, translucent materials, multimodal haptics, optical typography, and the 8 design principles.
- **`learn-taste.md`** *(from `learn-taste`)* — Turning session corrections (explicit, silent edits, nudges, reverts, confirmations) into durable `DESIGN.md` rules or automated lint checks.

### 2. UI Foundations, Libraries & Mobile Web (`references/ui-foundation/`)
- **`pick-ui-library.md`** *(from `pick-ui-library`)* — Curated library picks (`base-ui`, `cmdk`, `sonner`, `Base UI Drawer`, `input-otp`, `motion`, `NumberFlow`, `torph`, `recharts`/`liveline`, `dnd-kit`, `virtuoso`, `zustand`, `clsx`/`cva`, `next-themes`) and anti-pattern detector.
- **`prototype-variants.md`** *(from `prototype`)* — Isolated 3–5 variant divergence workflow using the verbatim dark-glass picker spec in [`assets/picker/PICKER.md`](assets/picker/PICKER.md).
- **`sonner-guide.md` & `sonner-api.md`** *(from `ask-sonner`)* — Complete `<Toaster />` and `toast()` setup, styling escalation ladder, headless mode, multi-toaster targeting, troubleshooting, and prop tables.
- **`mobile-native.md`** *(from `mobile-native`)* — 11 mobile-web platform fixes (sticky hover, tap highlight, `100dvh`/`100svh`, 16px input zoom prevention, 300ms click delay, `overscroll-behavior`, `viewport-fit=cover` + `env(safe-area-inset-*)`, `user-select`, `touch-action`, dual `theme-color`, real-hardware debugging).

### 3. Web Motion, Choreography, Gestures & Performance (`references/motion/`)
- **`animate.md` & `animate-recipes.md`** *(from `animate`)* — 7-step animation build sequence and production recipes.
- **`choreograph.md` & `choreograph-recipes.md`** *(from `choreograph`)* — Lead/Support/Decoration/Static casting, Together/Overlap/Sequence/Carry relationships, non-uniform staggers, distance-scaled durations, and `useAnimate` patterns.
- **`gestures.md`** *(from `gestures`)* — Track vs. Release phase split, `useMotionValue`, velocity + distance dismissal, iOS sheet curve, hold asymmetry, and touch checklist.
- **`interrupt-ui.md`** *(from `interrupt-ui`)* — Halfway interruption testing (30%/70%, rapid toggles, Escape mid-open, pointer-events during close) and root-cause fixes.
- **`animation-performance.md`** *(from `animation-performance`)* — 8ms (120Hz) / 16.7ms (60Hz) frame budget, compositor vs. paint vs. layout properties, WAAPI vs. rAF, Motion 14.2+ acceleration, inherited CSS variable traps, and `will-change` discipline.
- **`animation-vocabulary.md`** *(from `animation-vocabulary`)* — Authoritative reverse-lookup glossary mapping vague visual descriptions to exact motion terminology.

### 4. Quality Audits, CLS & Worst-Case Stress Testing (`references/quality-audits/`)
- **`review-animations.md` & `animation-standards.md`** *(from `review-animations`)* — 10 non-negotiable standards, aggressive escalation triggers, remedial hierarchy, and `Before | After | Why` review format.
- **`improve-animations.md`, `animation-audit.md` & `animation-plan-template.md`** *(from `improve-animations`)* — Read-only 8-category codebase survey and self-contained implementation plan authoring.
- **`find-animation-opportunities.md`** *(from `find-animation-opportunities`)* — Restrained 4-gate opportunity hunter with rejected-candidates discipline.
- **`remove-animations.md`** *(from `remove-animations`)* — Subtraction tree, removal hazards (hidden start states, `onExitComplete`, layout-masking shifts), and cleanup checklist.
- **`fix-layout-shift.md` & `layout-shift-catalog.md`** *(from `fix-layout-shift`)* — Slow 4G + cold cache Playwright `LayoutShift` harness at `390px`/`1440px`, ffmpeg side-by-side comparison, and root-cause catalog.
- **`break-ui.md` & `break-ui-catalog.md`** *(from `break-ui`)* — Plausible/schema-backed worst-case data generator behind a dev-only **Demo data / Worst case** toggle and failure-signature catalog.

### 5. Transitions.dev Library, Token Polish & AI UI Generation (`references/transitions/` & `assets/`)
- **`transitions-catalog.md` & `recipes/01..38.md`** *(from `transitions-dev`)* — 38 portable `t-*` CSS transitions (including `33-text-morph.md`, `34-text-swap-soft.md`, `35-donut-chart.md`) with semantic variables and `prefers-reduced-motion` guards (`transitions reveal/review/apply/refine`).
- **`transitions-polish.md` & `polish-refine-rules.md`** *(from `transitions-polish`)* — 5-dimension token scale in [`assets/motion-tokens.css`](assets/motion-tokens.css), usage-first mapping, open/close asymmetry, hover in/out, and stagger/delay rules (`transitions review/polish`).
- **`ui-generation.md`, `generation/01..10.md` & `assets/ui-generation/`** *(from `transitions-ui-generation`)* — 10 AI generation variants (`ui`, `text`, `small-text`, `image`, `auto`, `transform`, `generation`, `scan`, `analyze`), zero-dependency JS/CSS runtime, and interactive demos (`transitions generate / generate texts / generate preview`).

### 6. Native Mobile (Expo / React Native) & Swift (`references/mobile-apple/`)
- **`animate-expo.md` & `animate-expo-recipes.md`** *(from `animate-expo`)* — Reanimated 4 UI-runtime animations, Gesture Handler, Expo Router native sheets/tabs, `react-native-keyboard-controller`, `expo-haptics`, and 120fps ProMotion configuration.
- **`write-swift.md`** *(from `write-swift`)* — Modern Swift (6.2/6.3) progressive-disclosure engineering: value types, `~Copyable`, Approachable Concurrency (`MainActor` default + `@concurrent`), structured tasks, `some` vs. `any`, `InlineArray`/`Span`, Swift Testing, and Swift 6 migration.

---

## Directory Structure

```text
frontend-design/
├── SKILL.md                     # Master skill entry point, guardrails & task router
├── README.md                    # Documentation & full discipline map
├── agents/
│   └── openai.yaml              # Agent interface metadata
├── assets/
│   ├── motion-tokens.css        # Transitions.dev shared CSS custom properties
│   ├── picker/PICKER.md         # Prototype variant picker harness spec
│   └── ui-generation/           # Self-contained JS/CSS runtime + interactive HTML demos
└── references/
    ├── philosophy/              # design-engineering, apple-fluid-interfaces, learn-taste
    ├── ui-foundation/           # pick-ui-library, prototype-variants, sonner, mobile-native
    ├── motion/                  # animate, choreograph, gestures, interrupt-ui, performance, vocabulary
    ├── quality-audits/          # review, improve, find-opportunities, remove, fix-layout-shift, break-ui
    ├── transitions/             # transitions-catalog, polish, ui-generation, recipes/, generation/, LICENSE.txt
    └── mobile-apple/            # animate-expo + recipes, write-swift
```

---

## Quick Usage

1. **Install or reference `SKILL.md`** as your frontend engineering skill (already canonicalized in `skills-agents-all/.agents/skills/frontend-design/` when used with that repo).
2. **Import motion tokens once** from [`assets/motion-tokens.css`](assets/motion-tokens.css) when adopting `transitions.dev` transitions or tokenizing ad-hoc CSS motion.
3. **Preview AI UI generation demos** locally by serving [`assets/ui-generation/`](assets/ui-generation/) over HTTP (e.g., `npx serve assets/ui-generation`).
4. **License note:** The `transitions.dev` recipes, tokens, and UI-generation runtime under `references/transitions/` and `assets/ui-generation/` carry their own license ([`references/transitions/LICENSE.txt`](references/transitions/LICENSE.txt) — free for personal and commercial use; no redistribution of the library itself).
