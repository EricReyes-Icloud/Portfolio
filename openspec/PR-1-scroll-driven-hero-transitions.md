# PR-1: Scroll-driven Hero and PROYECTOS transitions

## Description

The landing page jumped straight from the Hero into the project content, so the transition had no rhythm and the user had no control over it. We needed the Hero content to float upward while the gradient and particles stayed in place, then fade the ambient layer to the darkest background, then reveal a standalone `PROYECTOS` interstitial that appears and disappears as the user keeps scrolling. Every phase had to be driven by scroll position, with no autoplay.

This is implemented as two pinned GSAP `ScrollTrigger` timelines with `scrub`: one wrapping the Hero and one for the new `ProjectsIntro` section. The Hero timeline moves its content out completely before fading the background, so the ambient layer never disappears while content is still on screen. A second pass fixed the horizontal overflow introduced by the pin spacers and replaced the system scrollbar with a dark, minimal one derived from the existing design tokens.

## Changes Made

### Features

- `src/sections/Hero/HeroScrollTransition.tsx` — client wrapper that pins the Hero and scrubs a timeline: content `yPercent: -100` over `0–0.6`, ambient fade over `0.6–0.9`, dark hold over `0.9–1.0` (`end: "+=180%"`).
- `src/sections/ProjectsIntro/ProjectsIntro.tsx` and `src/sections/ProjectsIntro/ProjectsIntro.module.css` — new standalone dark section with centered `PROYECTOS` in the Geist display tokens; pinned scrub timeline with fade in `0–0.2`, hold `0.2–0.8`, fade out `0.8–1.0` (`end: "+=120%"`).
- `src/app/page.tsx` — composes `HeroScrollTransition` around `Hero` and mounts `ProjectsIntro`.
- `src/sections/Hero/Hero.tsx` and `src/components/hero/HeroBackground.tsx` — add `data-hero-content` and `data-hero-background` hooks for the timeline.
- `src/lib/gsap.ts` — centralizes `ScrollTrigger` and `SplitText` registration behind `ensureGsapPlugins()`.
- `src/components/ui/TextReveal/TextReveal.tsx` — consumes the centralized plugin registration.

### Bug fixes

- `src/sections/Hero/HeroScrollTransition.tsx` — the original `-38svh` travel stopped at mid-scroll and the ambient fade ran while content was still visible; replaced with a full exit and removed `invalidateOnRefresh` to avoid re-recording start values on refresh.
- `src/components/hero/particles/ParticleBackground.tsx` — pauses the RAF loop through `IntersectionObserver` and `visibilitychange` when the Hero is offscreen or the tab is hidden.
- `src/styles/globals.css` — `overflow-x: clip` on `html, body` contains the horizontal overflow from ScrollTrigger pin spacers without turning the root into a scroll container.

### Styling

- `src/styles/globals.css` — dark scrollbar: `--color-bg` track and corner, thumb derived from `--color-text` via `color-mix` (24% at rest, 40% on hover), 10px gutter with a 2px inset border and pill radius; `scrollbar-width: thin` and `scrollbar-color` for Firefox.

### Configuration

- `src/app/layout.tsx` — registers local Geist font faces and applies `--font-geist` to the root element.
- `eslint.config.mjs` — ignores generated build output directories.

### Documentation

- `odd/tasks/scroll-transitions.md` — ODD feature document with specs, tasks and verification log.

## Impact

- Scrolling now drives both cinematic phases; there is no autoplay. The pinned sections add `180vh` and `120vh` of scroll distance before the project content.
- Reduced-motion users get a static final state instead of pinned scrub timelines.
- The horizontal scrollbar is gone and the vertical scrollbar now matches the dark palette. `overflow-x: clip` was chosen over `hidden` so ScrollTrigger's fixed pin keeps working.
- No public API, CLI flag, config schema or published export changed, and no dependency changed.
- Visual review of the scrollbar styling is still pending. The Hero sequence, the `PROYECTOS` hold and the horizontal-overflow fix were confirmed visually.

## Notes

- Verify with `pnpm dev`: scroll slowly from the Hero, confirm the content leaves before the ambient layer fades, then confirm `PROYECTOS` stays readable before fading out. Check that no horizontal scrollbar appears and hover the right edge for the thumb.
- `pnpm lint` and `pnpm build` pass; the build prerenders eight static routes.
- This branch includes `ca26471`, merging `main` at `2bb5b67`. The Hero assets and particle modules brought in by that merge already exist on `main`.
- The three individual project sections are not part of this change; premium Hero polish is deferred to a final pass.
