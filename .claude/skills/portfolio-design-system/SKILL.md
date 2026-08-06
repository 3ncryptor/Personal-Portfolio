---
name: portfolio-design-system
description: >-
  Design system and motion-language reference for the Aryan Vibhuti portfolio
  (Portfolio-AV). Use before building or modifying any section/component on
  this site so new UI matches the established colors, typography, spacing,
  section anatomy, and GSAP animation conventions instead of inventing new
  ones. Load whenever adding a section (e.g. Skills, Experience, Blog),
  touching globals.css, or reviewing this repo's frontend for consistency.
---

# Portfolio-AV Design System

Source of truth extracted from the actual codebase (not aspirational) — every
value below is already in use somewhere in `src/`. When adding new UI, reuse
these values before introducing new ones. If a genuinely new pattern is
needed, add it here too so the next agent inherits it.

## Section rhythm (dark / light alternation)

Sections alternate between two backgrounds down the page:

- **Light**: `#f0efed` (warm off-white) — `TextRevealSection`, `WorksSection`, `ProcessSection`
- **Dark**: `#000000` / `#04060c` (near-black) — `HeroSection`, `SpecialtiesSection`, `TestimonialsSection`, `ImpactSection`, `Footer`

A new section should pick one of these two, not a third background color, unless it's deliberately a visual break (like the hero's canvas).

## Color palette

| Role | Value | Where |
|---|---|---|
| Accent (brand orange) | `#e84d2b` (light sections), `#e05a2b` (dark sections) | dot markers, CTA icon circles, active step-dots |
| Light-section heading text | `#111` | h2/h3 on `#f0efed` |
| Light-section body text | `#555` / `#777` | paragraph copy |
| Light-section muted/meta text | `#888` / `#aaa` | "(AV® — 0X)", "©2025", dividers |
| Light-section borders | `#d5d2cd` / `#d8d5d1` | divider lines, card borders |
| Light card fill | `#e8e5e1` | ProcessSection step cards, CTA button fill |
| Dark-section card fill | `#161616` (front), `#1f1f22` (back) | testimonial flip cards |
| Dark-section body text | `white/50`–`white/70` (Tailwind opacity) | body copy on black |
| Dark-section borders | `white/10`–`white/20` | card/section borders on black |

Tailwind's `oklch`-based CSS variables in `globals.css` (`--background`, `--foreground`, `--primary`, etc.) exist for shadcn-style components but the hand-built sections above use raw hex/rgba inline — match whichever convention the surrounding section already uses; don't mix both in one section.

## Typography

- `font-serif` → Cabinet Grotesk (local font, `--font-serif`) — **all headings** (h1/h2/h3), always `font-bold` or `font-black`, tight tracking (`tracking-tight`/`tracking-tighter`).
- `font-sans` → Poppins (`--font-poppins`, the default `font-sans`) — body copy, nav, labels, buttons.
- `font-mono` → Geist Mono — numeric/technical labels only (step numbers, timeline ticks, "(AV® — 0X)").
- Headings size with `clamp()`, not fixed Tailwind text sizes, e.g. `clamp(2rem, 4.5vw, 3.6rem)`. Reuse this pattern for new heading sizes instead of picking a static `text-5xl`.
- Body copy sizes are small and deliberate: `13px`–`15px` is the norm for paragraph text on both light and dark sections, `lineHeight: 1.6`–`1.7`.

## Section anatomy (light sections especially)

Most light-background sections (`WorksSection`, `ProcessSection`) share this exact header pattern — reuse it verbatim for new sections in the same visual family:

```
[hairline divider with a "+" glyph centered]
[header row]: [8-12px accent-colored square dot] [section label, text-sm font-medium, #333]  ···  "(AV® — 0X)"  ···  "©2025"
[section content]
```

Section `id` attributes are load-bearing — they're the anchor targets for `Footer.tsx`, `NavigationOverlay.tsx`, and `HeroSection.tsx`'s nav. Current canonical ids, do not rename without updating all three nav sources:

`#hero` `#about` `#work` `#process` `#specialties` `#testimonials` `#impact` `#contact`

A new section needs a new unique id added to all three navs (Footer pills, NavigationOverlay links, and Hero's inline nav if applicable).

## Shape language

- Cards: `rounded-2xl` or `rounded-3xl`.
- Buttons/pills: `rounded-full`.
- The recurring CTA button shape: a small `rounded-full` circular icon badge (orange fill, white diagonal arrow SVG, `~38-48px`) immediately left of a text label, both wrapped in a `rounded-full` pill — see `ProcessSection`'s "Contact now" button and `TextRevealSection`'s "Get in touch" button. Reuse this exact shape for any new primary CTA rather than a plain rectangular button.
- Global utility classes already defined in `globals.css`: `.viper-btn` (pill, hover lift `translateY(-1px)`) and `.viper-card` (16px radius, hover lift `translateY(-4px)`, `cubic-bezier(0.25,0.46,0.45,0.94)`) — prefer these over ad hoc hover transforms when a new card/button needs a hover lift.

## Motion system

All motion runs on **GSAP + ScrollTrigger**, not Framer Motion/CSS-only, except the two `motion/react` usages in `ui/` helpers. Stay on GSAP for scroll-driven work to keep one animation engine per concern.

**Cleanup pattern (mandatory)** — every section wraps its animations in `gsap.context()` scoped to the section ref, and returns `ctx.revert()` on unmount:

```tsx
useEffect(() => {
  const ctx = gsap.context(() => {
    // gsap.fromTo / ScrollTrigger.create calls here
  }, sectionRef);
  return () => ctx.revert();
}, []);
```

**Entrance reveal** (the single most-repeated animation in this codebase): fade + rise, triggered on scroll into view.

```ts
gsap.fromTo(target,
  { opacity: 0, y: 20-50 },       // 20 for small elements, 50 for cards
  { opacity: 1, y: 0, duration: 0.7-1.0, ease: "power3.out",
    scrollTrigger: { trigger: target, start: "top 85%-90%", toggleActions: "play none none reverse" } }
);
```

Grouped elements (cards, list items) get `stagger: 0.14-0.16`. Reuse `power3.out` for entrances, `power2.out` for smaller/secondary elements, `power4.inOut` for full-overlay slide transitions (nav open/close).

**Scroll-scrubbed motion** (word reveals, marquees tied 1:1 to scroll position) uses `scrub: 0.5` rather than a fixed duration — the animation position is derived from scroll position, not time. Used in `SpecialtiesSection` (word track) and `TextRevealSection` (word-by-word opacity reveal).

**Hover micro-interactions**: `scale(1.02-1.05)` on card hover, `translateY(-1px to -4px)` on button hover, `duration-300` to `duration-500`, always paired with `ease-out`/`cubic-bezier(0.25,0.46,0.45,0.94)`. Never snap instantly — minimum hover transition is 200ms.

### Animation philosophy (Emil Kowalski-influenced)

Apply these as defaults for any new motion, on top of the mechanical patterns above:

1. **Motion communicates state change, not decoration.** Only animate opacity/transform (position, scale, rotation) — properties that don't trigger layout/paint thrashing. Never animate `width`/`height`/`top`/`left` directly; animate `transform`/`scale`/`translate` instead.
2. **Every curve should feel physical, not linear.** This codebase already avoids `ease: "linear"` for anything user-perceptible (the two exceptions — `SpecialtiesSection`'s scrub track and `WorksSection`'s marquee — are continuous/scroll-locked motion, where linear is correct because it's 1:1 with an external input, not a discrete transition). Discrete enter/exit transitions should always use a power/spring-style ease.
3. **Restraint over spectacle.** One clear motion idea per section (a reveal, a flip, a scrub-track) — don't stack multiple unrelated animation techniques onto one element. Every current section follows this; keep new ones just as single-minded.
4. **Consistent duration bands, not bespoke timings per component.** Micro-interactions (hover): 200-500ms. Entrance reveals: 600-1000ms (900-1300ms for a deliberately slower flip/reveal moment, as in `TestimonialsSection`). Full-screen overlay transitions: 650-750ms. Pick from these bands rather than a new arbitrary number.
5. **Respect `prefers-reduced-motion` for anything beyond a subtle fade.** None of the current sections check this — when adding a new large/attention-grabbing animation (a big scroll-scrub, a flip, a canvas effect), gate the motion-heavy variant behind `window.matchMedia("(prefers-reduced-motion: reduce)")` and fall back to a plain opacity fade.

## When adding a new section

1. Decide light (`#f0efed`) or dark (`#000000`) background based on where it sits in the page's alternation.
2. Reuse the divider + header-row anatomy if it's a peer of Works/Process; use the dark full-bleed pattern (like Specialties/Skills/Experience/Testimonials) if it's a peer of those instead.
3. Add its `id` to `Footer.tsx` pills and `NavigationOverlay.tsx` links (full sitemap). `HeroSection.tsx`'s persistent top nav is intentionally trimmed to 4 curated items (Home/Work/Experience/Contact) — do not add new sections there by default; it's a quick-link subset, not the full sitemap.
4. Animate entrance with the `gsap.context` + `fromTo(opacity, y)` + `ScrollTrigger` pattern; add `ctx.revert()` cleanup.
5. Use `clamp()` for heading sizes, Cabinet Grotesk (`font-serif`) for the heading, Poppins (default `font-sans`) for body copy.

## Dark-section eyebrow + heading pattern (Testimonials/Skills/Experience)

A second header anatomy exists alongside the light-section divider pattern above — used by dark full-bleed sections that need a centered intro before their content:

```
[centered eyebrow]: [8px accent-colored dot] + UPPERCASE label, text-[11px], tracking-widest, color #e05a2b
[centered h2]: font-serif font-bold, clamp(2.5rem, 5vw, 4.5rem), white
```

Reuse this verbatim for any new dark section that needs an intro (see `SkillsSection.tsx`, `ExperienceSection.tsx`, `TestimonialsSection.tsx`) rather than inventing a new heading treatment.

## Interactive project mockups (`ui/mockups/`)

For portfolio/work items that are developer tools (no real product screenshot to show), match each mockup to what the tool *actually* outputs when run — don't default to one generic style. Two shared shells, pick per project:

- **`MockupWindow.tsx`** — a browser-chrome shell (3 dots + a fake local-URL pill) for projects with a genuine web/extension surface. Used by `ExtensionMockup.tsx` (AlgoLedger's browser extension popup).
- **`TerminalWindow.tsx`** — a macOS-terminal-chrome shell (red/yellow/green traffic-light dots, monospace body) for projects that are actually CLIs. Used by `SendMockup.tsx` (MailSender) and `ForecastMockup.tsx` (the AQI project) — both render realistic CLI output: real-looking command lines, colored status text, a live progress bar rendered in block characters (`█`/`░`), and for the AQI one a literal Rich-style box-drawing table (`┏━━━┳━━━┓...`), since that project's real CLI uses Python's `rich` library.
- **`VSCodeMockup.tsx`** (DevStack, bespoke, no shared shell) — a fake VS Code window: an Explorer file-tree sidebar that populates with real filenames as an integrated terminal panel below it runs the actual CLI wizard prompts (`? Select framework  ❯ NestJS`), because that's genuinely what happens when you scaffold a project with it.

All of them: plain `useState`, click-driven step/prompt progression ending in a "View real project →" link, no GSAP (discrete UI state, not scroll/entrance motion — see the "Animation philosophy" restraint rule above). When adding a new project mockup, first ask "what does running this actually look like" before picking a shell — don't force everything into one aesthetic.

## Hero — dark field, orange accent, real portrait on the right

`HeroSection.tsx` is dark-primary (`#04060c`, the same token used everywhere else on the site) with `#e84d2b` restored to a sparing accent role (the "\*" mark, the small dot, `CustomCursor`'s hover-fill) — an earlier full-orange-field version was tried and reverted; the hero now matches the sitewide dark/light rhythm rather than being a third color zone. Layered on the dark field: a faint two-axis CSS grid texture (`.hero-grid`, `rgba(255,255,255,0.05)` lines, no canvas), a small `(AV® — 01)`-style numbered index tag (reusing the exact meta-text pattern from `WorksSection.tsx`/`ProcessSection.tsx` header rows), and symmetric rotated-text edge rails (`.hero-rail-left`/`.hero-rail-right`, vertically centered in the middle third of the viewport, hidden below `768px` — status text left, email right, each with a thin divider). A real illustrated portrait (`public/AryanPortrait.webp`, via `next/image` with `fill` inside a `.hero-portrait` container locked to the source's exact `aspect-ratio` — do not size the container with independent width/height units, it distorts the proportions) sits right-of-center, sized/positioned to clear both the bottom text blocks and the edge rails. Content anatomy otherwise unchanged: "Aryan\*" wordmark bottom-left, a GSAP scramble-cycling role tagline underneath it (`Full-Stack Developer → AI Engineer → Security Researcher → Founder, BellCurve Studio`, ~2.5s/cycle — tween the actual `gsap.core.Tween` instance, not a fresh throwaway object per cycle, or overlapping cycles from a double-invoked effect will never settle), blurb+AV seal bottom-right, scroll cue bottom-center.

**Background-removal technique for illustrated assets with a baked-in flat background**: many AI-illustrated portraits/cutouts have alpha channel support (`hasAlpha: yes` in `sips`/`magick`) but are still fully *opaque* at every pixel (`srgba(255,255,255,1)` at the corners, not `0`) — the alpha channel existing doesn't mean the background is actually transparent. Verify with `magick <file> -format "%[pixel:p{2,2}]"` before assuming transparency. For a clean flat-color background (not a gradient/photo), `magick <file> -fuzz 4% -transparent white` reliably cuts it out — composite the result onto a real dark/light test swatch and inspect before trusting it blends.

This synthesis is grounded in references Aryan shared directly: [MannSales.co](https://dribbble.com/shots/21824862-MannSales-co-Hero) (full color-field commitment — tried, then reverted back to dark-primary since it inverted the site's established accent hierarchy), the [Adrian Murphy Webflow template](https://webflow.com/made-in-webflow/website/webdev-for-you-adrian-murphy-template) (grid/blueprint texture, numbered nav labels, symmetric edge rails — kept), and Zajno's "7-year journey" site (counters/labels as a texture device). A prior type-only dark-canvas version and a full-orange-field version (see git history) were each tried and superseded before landing here.

**Three earlier centerpiece mechanics were tried and explicitly rejected** before landing here: a composited character-cutout image (two illustrated personas swapped via canvas — fought transparent-PNG-box-tint and text-collision problems no matter how it was resized/repositioned), a full-viewport mouse-trail reveal mask (spotlight-shaped light/dark theme swap), and a cursor-reactive particle/constellation field. All three introduced a busy central visual competing with the text. **Do not reintroduce a hero centerpiece graphic/canvas effect, and do not extend the full-color-field treatment to other sections' backgrounds, without being explicitly asked again.**

## Works section is a plain card list — no sticky/pin stacking

`WorksSection.tsx` renders its 4 project cards as an ordinary vertical list (`flex flex-col gap-6`), each with just the standard `fromTo(opacity, y)` entrance on `top 90%` — nothing else. **Several stacking-card mechanics were tried here and explicitly rejected** (CSS `position: sticky` with incremental `top` offsets, a GSAP `ScrollTrigger` pin with a recede scale/fade, a slot-wrapper + sticky hybrid) — all were reverted after repeated rounds of not looking right. Do not reintroduce any card-stacking/pinning behavior on this section without being explicitly asked again; a plain list is the deliberate, current state.

## Text-forward grid pattern (Skills)

For content that's a list of facts rather than a visual showcase, skip cards/imagery: a centered eyebrow+heading intro (above pattern), then a bento-style `grid` of category cards (bigger categories span 2 columns), each rendering its items as chip pills (not plain `<li>` text) with accent-glow hover. Category cards stagger in with the standard `gsap.context` + `fromTo(opacity, y)` pattern; chips inside get a fast secondary stagger (`~0.04s`, `back.out(1.7)`) once their card is in view. Keep curation deliberate — list only what's real and relevant, not an exhaustive dump (explicit requirement, not just style).

## Flat hover-driven list pattern (Experience)

Experience deliberately has **no** timeline rail/line/dots — that was tried and explicitly rejected as looking bad. It's a flat list of rows (`border-top` dividers, per-row `ScrollTrigger` entrance), with the interest carried entirely by a combined hover microinteraction on each row: background tint (`hover:bg-white/[0.04]`), the left content group nudging right (`group-hover:translate-x-1.5`), and both the period label and role heading shifting to the accent color — all on one `group` wrapper, `duration-300`. Do not reintroduce a timeline visual here without being asked again.

## Shared data + card seam (`projects.ts` / `ProjectCard` / `SiteHeader`) — admin-panel-ready

`src/data/projects.ts` is the single source of truth for project content: a `Project` interface, a private array, and two selectors — `getFeaturedProjects()` (homepage `WorksSection`, curated subset) and `getAllProjects()` (`/projects` page, everything). Both consumers render through the shared `src/components/ProjectCard.tsx` (props: `{ project, index, total }`, computes its own `num`/`totalLabel`) so there is zero visual drift between the homepage and the full listing. When this becomes admin-panel/DB-backed in v2, only the selectors' internals change — consumers stay untouched. Follow this same shape for any other content type that needs a "curated homepage subset + full listing page" split.

`src/components/SiteHeader.tsx` (logo + Menu pill + `NavigationOverlay`) is shared between `HeroSection` and `ProjectsPageContent` — any new full page that needs real site nav should mount `SiteHeader`, not a bare back-link (that's what `/blog` originally lacked before this pattern existed).

## `/projects` page pattern

A full listing page reuses the exact light-section divider/header-row anatomy from `WorksSection` (same "+", accent dot + label, "(AV® — 0X)", "©year"), just with a different heading and the full `getAllProjects()` set instead of the featured 4. Structure: dark `SiteHeader` band → light listing section → `Footer`. `WorksSection` links out to it via a `rounded-full` pill CTA ("View All Projects ↗") in its title row, matching the standard CTA shape.

## Contact section — UI only, no real backend yet (defer honestly)

`ContactSection.tsx` is the dark section that now owns `id="contact"` (moved off `Footer.tsx`, which no longer carries that id). It follows the dark eyebrow+heading pattern on the left, a Name/Email/Subject/Message form on the right (dark inputs, `border-white/15`, `focus:border-[#e05a2b]`), and the same circular-icon-badge pill CTA shape as everywhere else for the submit button. **Submission is intentionally simulated** — local `idle/sending/success/error` state, client-side validation only, a `setTimeout` delay, and a deliberately modest success message ("Got it — thanks for reaching out.") that never claims the message reached anywhere real. A `TODO(v2)` comment marks where a Server Action (this Next.js version's idiomatic mutation path — confirmed via `node_modules/next/dist/docs/01-app/02-guides/server-actions.md`) slots in when the backend is actually built. Do not wire real submission/delivery here without being explicitly asked — that is out of scope until v2.
