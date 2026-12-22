---
name: frontend-design
description: >-
  Comprehensive frontend design engineering, UI polish, motion, choreography,
  gestures, performance, layout stability, and cross-platform interface craft
  synthesizing 25 specialized disciplines (Emil Kowalski design engineering,
  Apple Fluid Interfaces, transitions.dev CSS & AI UI generation, React Native /
  Expo Reanimated, and modern Swift). Use when building, prototyping, animating,
  reviewing, auditing, or hardening any UI: hover/press states, popovers,
  modals, drawers, toasts (Sonner), tabs, accordions, staggered entrances,
  drag/swipe gestures, interruptible transitions, 60/120fps performance,
  layout-shift (CLS) fixes, worst-case UI stress testing, mobile-web native
  polish, UI library selection, motion tokenization, AI generation reveals,
  Expo animations, or Swift 6 UI/concurrency code.
---

# Frontend Design & Motion Engineering Skill

## Mission

Build and refine user interfaces where unseen details compound into software
that feels effortless, fast, physical, and reliable — whether on desktop web,
mobile browsers, Expo/React Native, or native Apple/Swift platforms.

> Taste is trained, not innate. Unseen details compound. Sometimes the best
> animation is no animation at all.

Never guess at curves, copy-paste bloated motion, or judge mobile feel from a
desktop laptop. Gate every animation by usage frequency, animate only
compositor-safe properties, keep every transition interruptible, fix layout
shifts at their source, and verify on real hardware when interaction or feel is
at stake.

---

## 1. Non-negotiable craft & engineering guardrails

These rules apply across every UI, component, and motion decision:

1. **Frequency gate comes first.** Never animate keyboard-initiated actions or
   surfaces hit **100+ times/day** (command palettes, keyboard shortcuts, core
   navigation, tab switches). Keep **10+/day** interactions near-imperceptible;
   reserve standard motion for **occasional** UI (modals, drawers, toasts) and
   delight for **rare / first-time** moments.
2. **Every animation must name its purpose.** Valid purposes: *Feedback*,
   *Spatial consistency*, *State indication*, *Preventing a jarring change*,
   *Explanation* (marketing/onboarding), or *Delight* (rare tier only). If the
   only reason is "it looks cool," do not animate.
3. **Sub-300ms UI budget.** Keep standard UI transitions under `300ms`
   (`100–160ms` press, `125–200ms` tooltips/popovers, `150–250ms`
   dropdowns/selects). Documented exceptions: modals/drawers (`200–500ms`) and
   Sonner-style toasts (`400ms ease`).
4. **Never `ease-in` on UI.** Entering/exiting uses `ease-out` (immediate
   response); moving/morphing on screen uses `ease-in-out`; hover/color changes
   use `ease`; continuous progress/marquees use `linear`. Prefer strong custom
   cubic-beziers over weak built-ins.
5. **Physicality & trigger-aware origins.** Never enter from `scale(0)` — start
   from `scale(0.9–0.97)` + `opacity: 0`. Scale popovers, dropdowns, menus, and
   tooltips from their trigger (`transform-origin: var(--transform-origin)`), not
   center (modals remain centered). Add `:active { transform: scale(0.97) }` to
   pressable controls.
6. **Interruptibility is mandatory.** Never use `@keyframes` for rapidly
   triggered UI (toasts, toggles, menus) or gesture-driven elements — keyframes
   restart from zero. Use CSS transitions (with `@starting-style` for mount
   entry) or velocity-preserving springs. State changes on click, never on
   `onAnimationEnd`.
7. **Compositor-only properties by default.** Animate `transform` and `opacity`
   (plus `clip-path` and measured-height accordions as documented exceptions).
   Never ship `transition: all`, never animate `width`/`height`/`top`/`left`/
   `margin`/`padding` for movement/sizing, and never update an inherited CSS
   variable on a parent to drive child transforms. Keep `blur()` under `20px`.
8. **Hardware capability & accessibility ship with the code.** Gate hover
   effects behind `@media (hover: hover) and (pointer: fine)`. Support
   `prefers-reduced-motion: reduce` with gentler opacity/color transitions (not
   zero feedback). Never disable pinch-zoom (`user-scalable=no`).
9. **Fix causes, not symptoms.** Never mask layout shifts by fading or delaying
   renders — reserve dimensions, match font metrics, use `tabular-nums`, and
   align skeletons.
10. **Cheapest tool that works.** CSS transitions for state toggles →
    `@starting-style` for mount entries → CSS animations for off-main-thread
    predetermined motion → WAAPI for programmatic CSS → Motion (`motion/react`)
    for springs, layout animations, exit unmounts, and gestures.

---

## 2. Task router (25-skill discipline map)

Open the exact reference file(s) matching the user's task rather than loading
everything at once:

| When the task involves… | Open reference(s) |
|---|---|
| **General UI polish, interactions, clip-path, debugging** | [design-engineering.md](references/philosophy/design-engineering.md) |
| **Fluid physics, springs, velocity projection, translucency, optical typography** | [apple-fluid-interfaces.md](references/philosophy/apple-fluid-interfaces.md) |
| **Choosing a UI/motion/chart/state library** | [pick-ui-library.md](references/ui-foundation/pick-ui-library.md) |
| **Building 2–5 distinct UI variants behind a live picker** | [prototype-variants.md](references/ui-foundation/prototype-variants.md) · [PICKER.md](assets/picker/PICKER.md) |
| **Sonner toasts setup, styling, headless mode, troubleshooting** | [sonner-guide.md](references/ui-foundation/sonner-guide.md) · [sonner-api.md](references/ui-foundation/sonner-api.md) |
| **Mobile web feeling like a browser (100vh, input zoom, sticky hover, notch)** | [mobile-native.md](references/ui-foundation/mobile-native.md) |
| **Building a single web animation from scratch** | [animate.md](references/motion/animate.md) · [animate-recipes.md](references/motion/animate-recipes.md) |
| **Coordinating multiple moving elements (stagger, hero, view swap, sequence)** | [choreograph.md](references/motion/choreograph.md) · [choreograph-recipes.md](references/motion/choreograph-recipes.md) |
| **Drag, swipe, drawers, sheets, snap points, rubber-banding, hold-to-confirm** | [gestures.md](references/motion/gestures.md) |
| **Fixing animations that jump, restart, or ignore clicks mid-flight** | [interrupt-ui.md](references/motion/interrupt-ui.md) |
| **Debugging jank, dropped frames, 60/120fps budget, CSS vs JS threads** | [animation-performance.md](references/motion/animation-performance.md) |
| **Naming a vague motion effect ("what's it called when…")** | [animation-vocabulary.md](references/motion/animation-vocabulary.md) |
| **38 ready-to-paste `t-*` CSS transitions & commands (`transitions reveal/apply`)** | [transitions-catalog.md](references/transitions/transitions-catalog.md) · [recipes/](references/transitions/recipes/) |
| **Motion-token audit & open/close asymmetry polish (`transitions review/polish`)** | [transitions-polish.md](references/transitions/transitions-polish.md) · [polish-refine-rules.md](references/transitions/polish-refine-rules.md) · [motion-tokens.css](assets/motion-tokens.css) |
| **AI "agent generating UI/text/image" wireframe & scan animations** | [ui-generation.md](references/transitions/ui-generation.md) · [generation/](references/transitions/generation/) · [assets/ui-generation/](assets/ui-generation/) |
| **Strict animation code review (diff/PR)** | [review-animations.md](references/quality-audits/review-animations.md) · [animation-standards.md](references/quality-audits/animation-standards.md) |
| **Whole-app motion audit & self-contained execution plans** | [improve-animations.md](references/quality-audits/improve-animations.md) · [animation-audit.md](references/quality-audits/animation-audit.md) · [animation-plan-template.md](references/quality-audits/animation-plan-template.md) |
| **Finding missing high-leverage motion (restrained)** | [find-animation-opportunities.md](references/quality-audits/find-animation-opportunities.md) |
| **Removing unnecessary/sluggish animations safely** | [remove-animations.md](references/quality-audits/remove-animations.md) |
| **Hunting & proving layout-shift (CLS) fixes with Playwright + video** | [fix-layout-shift.md](references/quality-audits/fix-layout-shift.md) · [layout-shift-catalog.md](references/quality-audits/layout-shift-catalog.md) |
| **Stress-testing UI with realistic worst-case data behind a toggle** | [break-ui.md](references/quality-audits/break-ui.md) · [break-ui-catalog.md](references/quality-audits/break-ui-catalog.md) |
| **Capturing user design corrections into `DESIGN.md` or lint checks** | [learn-taste.md](references/philosophy/learn-taste.md) |
| **React Native / Expo animations, gestures, Reanimated 4, haptics** | [animate-expo.md](references/mobile-apple/animate-expo.md) · [animate-expo-recipes.md](references/mobile-apple/animate-expo-recipes.md) |
| **Modern Swift (6.2/6.3), approachable concurrency, value types, Swift Testing** | [write-swift.md](references/mobile-apple/write-swift.md) |

---

## 3. Canonical curves, springs & motion tokens

Extend the project's existing tokens when present; never invent approximated
cubic-beziers.

### Core design-engineering curves

```css
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
```

### Apple / Motion spring baselines

- Critically damped UI settle (default, no bounce): `{ type: "spring", duration: 0.4, bounce: 0 }`
- Momentum / flick / drag release (slight bounce): `{ type: "spring", duration: 0.5, bounce: 0.2 }`
- Keep bounce in `0.1–0.3` and reserve it for momentum-driven or playful interactions.

### Transitions.dev shared token scale ([assets/motion-tokens.css](assets/motion-tokens.css))

- **Durations:** `--duration-stagger: 40ms`, `--duration-micro: 80ms`, `--duration-quick: 150ms`, `--duration-fast: 250ms`, `--duration-medium: 350ms`, `--duration-slow: 400ms`, `--duration-very-slow: 500ms`.
- **Easings:** `--ease-smooth-out: cubic-bezier(0.22, 1, 0.36, 1)`, `--ease-in-out: ease-in-out`, `--ease-out: ease-out`, `--ease-linear: linear`, `--ease-bounce: cubic-bezier(0.34, 1.36, 0.64, 1)`, `--ease-bounce-strong: cubic-bezier(0.34, 3.85, 0.64, 1)`.
- **Distances / Scales / Blur:** `--distance-{micro:4px, small:6px, base:8px, medium:12px, large:30px}`, `--scale-{large:0.96, medium:0.97, small:0.98, tiny:0.99}`, `--blur-{small:2px, medium:3px, large:8px}`.
- **Usage-first rule:** Match tokens by *what the motion does* (e.g., modal close → `--duration-quick` `150ms`, dropdown/modal open → `--duration-fast` `250ms`), honoring open/close asymmetry (closes faster/quieter; hover-out may be softer/springier) while keeping reversible swaps symmetric (tabs, accordion, icon swap, page side-by-side).

---

## 4. Curated UI stack & rapid prototyping

Before hand-rolling complex UI primitives, check `package.json` and pick from
the curated stack in [pick-ui-library.md](references/ui-foundation/pick-ui-library.md):

- **Primitives & overlays:** `base-ui` (dialogs, popovers, selects, menus), `Base UI Drawer` (bottom sheets/drawers), `cmdk` (command palettes), `sonner` (toasts), `input-otp` (OTP inputs), `leva` (control panels).
- **Motion & visuals:** `motion` (springs/gestures/layout/exit), `NumberFlow` (animated numbers), `torph` (animated text), `cobe` (3D globes), `satori` (OG images), `shiki` (code highlighting).
- **Data, interaction & styling:** `recharts` (general charts) / `liveline` (streaming charts), `dnd-kit` (drag & drop), `virtuoso` (virtualized lists), `zustand` (state), `clsx` + `cva` (class names & variants), `next-themes` (dark mode without flash).

When a design direction is ambiguous, use
[prototype-variants.md](references/ui-foundation/prototype-variants.md) and
[PICKER.md](assets/picker/PICKER.md) to build **3–5 genuinely divergent,
working variants** behind an isolated floating dark-pill picker (`1–N`, `←/→`, `R`,
`?v=` persistence), then promote only the chosen winner and clean up the
prototype surface.

---

## 5. Quality, stability & mobile verification workflows

Apply the targeted audit or hardening workflow as needed:

- **Mobile web baseline ([mobile-native.md](references/ui-foundation/mobile-native.md)):**
  `viewport-fit=cover`, `-webkit-tap-highlight-color: transparent`,
  `100dvh`/`100svh` (never `100vh`), `16px` minimum input font size (never
  `user-scalable=no`), `touch-action: manipulation` / `pan-x` / `pan-y`,
  `overscroll-behavior: none`/`contain`, `env(safe-area-inset-*)`, `user-select: none`
  on controls only, per-scheme `theme-color`, and **real device testing**.
- **Layout shift elimination ([fix-layout-shift.md](references/quality-audits/fix-layout-shift.md)):**
  Audit every route and interaction flow under Slow 4G + cold cache at `390px`
  and `1440px` using a `LayoutShift` `PerformanceObserver`, fix causes at the
  shared component source using [layout-shift-catalog.md](references/quality-audits/layout-shift-catalog.md),
  and verify before/after recordings.
- **Worst-case stress testing ([break-ui.md](references/quality-audits/break-ui.md)):**
  Build a realistic worst-case fixture (long names, unbreakable emails, 1-char
  names, `0`/`1`/`1000+` counts, missing fields, RTL, 200% zoom, dark mode)
  from [break-ui-catalog.md](references/quality-audits/break-ui-catalog.md)
  behind a dev-only **Demo data / Worst case** toggle and fix flex/grid/text
  breaks (`min-width: 0`, `flex-shrink: 0`, `overflow-wrap: anywhere`,
  `tabular-nums`, `Intl.PluralRules`).
- **Motion review, audit, subtraction & discovery:**
  - Strict diff review → [review-animations.md](references/quality-audits/review-animations.md)
  - Read-only codebase audit + self-contained plans → [improve-animations.md](references/quality-audits/improve-animations.md)
  - Subtracting sluggish/excess motion safely → [remove-animations.md](references/quality-audits/remove-animations.md)
  - Restrained opportunity hunting → [find-animation-opportunities.md](references/quality-audits/find-animation-opportunities.md)
  - Turning session corrections into `DESIGN.md` rules or lint checks → [learn-taste.md](references/philosophy/learn-taste.md)

---

## 6. Transitions.dev recipes & AI UI generation

When implementing or polishing web transitions with `transitions.dev`:

- **38 portable CSS recipes ([transitions-catalog.md](references/transitions/transitions-catalog.md)):**
  Install the `:root` block from [assets/motion-tokens.css](assets/motion-tokens.css)
  once, copy the matching `references/transitions/recipes/NN-*.md` CSS verbatim
  without stripping `@media (prefers-reduced-motion: reduce)` or `will-change`,
  and wire the documented `t-*` hooks + minimal JS orchestration.
- **Recognized commands:** `transitions reveal`, `transitions review`,
  `transitions apply`, `transitions refine`, `transitions polish`,
  `transitions generate`, `transitions generate texts`, and
  `transitions generate preview`.
- **AI UI generation ([ui-generation.md](references/transitions/ui-generation.md)):**
  Supports `ui`, `text`, `small-text`, `image`, `auto`, `transform`,
  `generation`, `scan`, and `analyze` variants across `skeleton` and
  `skeleton-texts` modes using the zero-dependency runtime in
  [assets/ui-generation/](assets/ui-generation/). Always await
  `document.fonts.ready` and `img.decode()` before invoking `generate()`.

*(Note: Preserve [LICENSE.txt](references/transitions/LICENSE.txt) terms — free
for personal and commercial use; no redistribution of the transitions.dev library
itself.)*

---

## 7. Native mobile (Expo / React Native) & Swift

- **Expo / React Native ([animate-expo.md](references/mobile-apple/animate-expo.md) & [animate-expo-recipes.md](references/mobile-apple/animate-expo-recipes.md)):**
  Keep continuous/gesture motion on the UI runtime (`react-native-reanimated` 4 +
  `react-native-worklets` + `react-native-gesture-handler`), use `.get()`/`.set()`
  shared-value access, `scheduleOnRN` only in `onEnd`/threshold reactions (never
  per-frame), `presentation: 'formSheet'`, `NativeTabs`, `RefreshControl`,
  `react-native-keyboard-controller`, `expo-haptics` synced on the causal frame,
  and verify on a **release build on a real device** (with `CADisableMinimumFrameDurationOnPhone: true`).
- **Modern Swift ([write-swift.md](references/mobile-apple/write-swift.md)):**
  Follow progressive disclosure (Swift 6.2/6.3 baseline): `struct`/`enum` before
  `class`, concrete types before protocols, `some P` before `any P`, main-actor
  synchronous execution with Approachable Concurrency before `async`/`@concurrent`/
  `actor`, structured tasks (`async let`, `withTaskGroup`), `InlineArray`/`Span`
  only after Instruments profiling, and **Swift Testing** (`@Test`, `#expect`,
  `try #require`) by default.

---

## 8. Definition of done

A frontend design or motion task is complete only when:
- [ ] Every added animation passed the frequency gate (`100+/day` = none) and
      names its purpose, curve, duration/spring, and exit symmetry.
- [ ] Only compositor-friendly properties (`transform`, `opacity`, or
      documented `clip-path`/accordion exceptions) animate; no `transition: all`
      and no inherited CSS-var transform drives.
- [ ] Triggered popovers/menus scale from their trigger (`var(--transform-origin)`),
      entrances never start at `scale(0)`, and all rapid/gesture UI is interruptible.
- [ ] Hover states are gated with `@media (hover: hover) and (pointer: fine)` and
      `prefers-reduced-motion` provides a gentler alternative.
- [ ] Mobile-web baseline rules (`100dvh`/`100svh`, `16px` inputs, safe areas,
      `overscroll-behavior`, `touch-action`) are satisfied where mobile applies.
- [ ] Layout shifts and worst-case data edge cases are fixed at the source, with
      code vs. real-device verification clearly distinguished in the final report.
