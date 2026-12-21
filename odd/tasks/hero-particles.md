Objective: Implement a real GPU particle background in the Hero (Three.js + GLSL FBO ping-pong) per openspec/instructions/prompt_of_hero.md, layered over the existing cinematic CSS background without breaking Hero UI.
Branch: main
Delivery strategy: ask-on-risk (local implementation; no push/PR unless requested)
Test runner: `pnpm lint` + `pnpm build` (no automated visual/animation test runner in repo)

## Specs

S1. Keep the existing cinematic CSS background intact and independent (`src/components/hero/HeroBackground.tsx` + `HeroBackground.module.css` implement `openspec/instructions/prompt_hero_background.md`). The particle layer renders above that CSS background and below Hero content; it must not change nav/text/carousel/portrait behavior or block pointer interactions.
Acceptance: CSS layers remain; particle canvas is `absolute inset-0`, behind `.content` (z-index layering), `pointer-events: none`; Hero UI remains interactive.
Check: code review + `pnpm build` + manual browser check.

S2. Implement a real GPU particle simulation (NOT CSS/DOM particles, NOT per-frame per-particle JS updates). Use Three.js WebGL, GLSL shaders, WebGL2 when available, ping-pong FBO (GPUComputationRenderer or equivalent) for positions/velocities, float/half-float data textures compatible with device.
Acceptance: simulation runs via ping-pong render targets and shaders; JS frame loop only advances sim + renders.
Check: code review of `particles/` modules + manual browser check.

S3. Particle field: 50,000–100,000 initial particles (configurable, device-adjusted). Horizontal 3D stream with higher density center, lower density toward edges, organic/asymmetric elongated wavy silhouette, depth/volume variation, soft edge dispersion. Gaussian/procedural init. No straight line, no sphere, no circular cloud.
Acceptance: config exposes `particleCount` and init produces the described distribution.
Check: visual browser check + config review.

S4. Motion: continuous organic flow using curl noise (simplex/perlin base), velocity+position integration, inertia/damping, subtle multi-scale variation, coherent shared current. No per-frame independent random jumps, no resets/teleports, no vibration.
Acceptance: movement remains alive without interaction and stays smooth.
Check: visual browser check.

S5. Mouse interaction: cursor mapped to simulation space applies smooth repulsion to nearby particles with distance falloff; optional tangential swirl; adjustable radius/strength/damping. On cursor leave, particles recover via field dynamics (no teleport). Must not block page interactions.
Acceptance: hover/move over hero displaces particles smoothly; UI clicks/hover unaffected.
Check: manual browser interaction check.

S6. Visual: deep black base (~#08090C, carried by existing background), white/gray tiny particles with slight size/opacity variation, soft luminous circular points (`gl_PointCoord`), denser center, softer edges, depth via size/luminosity. No large particles, no saturated/neon colors, no star look. Calibrated blending (no overexposure).
Acceptance: matches "luminous dust in an air current" over cinematic dark background.
Check: visual browser check.

S7. Performance & robustness: stable ~60fps on capable devices; cap pixel ratio; device-adjust particle count/resolution; no per-frame allocations/geometry-material recreation; `requestAnimationFrame`; pause when tab hidden; respect `prefers-reduced-motion` (no animated motion; static subtle frame or disabled). Controlled fallback if WebGL2/float textures unavailable (simplified/static, never break page). Clean disposal of geometries, materials, textures, render targets, listeners, RAF on unmount.
Acceptance: no console errors, no leaks on unmount/remount path, reduced-motion honored.
Check: code review + `pnpm build` + manual browser checks.

S8. Architecture/maintainability: separate modules under `src/components/hero/particles/` — `ParticleBackground.tsx` (React integration/lifecycle), `ParticleSimulation.ts` (GPU sim), `ParticleRenderer.ts` (points render), `ParticleShaders.ts` (GLSL), `ParticleInteraction.ts` (mouse/force), `config.ts` (centralized params). HeroBackground integrates the component without modifying unrelated app modules.
Acceptance: files exist with those responsibilities; config centralizes particleCount/particleSize/flowSpeed/noiseStrength/interactionRadius/interactionStrength/damping/opacity/depthRange.
Check: code review.

## Tasks

- T1 [S1,S8] — Create feature-doc + scaffold `src/components/hero/particles/` (config + module skeletons) and wire `ParticleBackground` into `HeroBackground` as an independent layer (SSR-safe dynamic). Status: done. Route: inline. Evidence: `odd/tasks/hero-particles.md`, `HeroParticles.tsx`, `HeroBackground.tsx`.
- T2 [S2,S3,S4,S8] — Implement GPU ping-pong simulation (init gaussian horizontal stream) + curl-noise flow + renderer (points sampling position texture). Status: done. Route: inline. Evidence: `particles/config.ts`, `ParticleSimulation.ts`, `ParticleShaders.ts`, `ParticleRenderer.ts`.
- T3 [S5,S6,S7,S8] — Implement mouse interaction, visual tuning (soft gl_PointCoord dust), perf caps (pixel ratio/count), prefers-reduced-motion, visibility pause, fallback, and full cleanup. Status: done. Route: inline. Evidence: `ParticleInteraction.ts`, `ParticleBackground.tsx` (reduced-motion/float fallback, ResizeObserver, visibility pause, dispose).
- T4 [S1..S8] — Run `pnpm lint` and `pnpm build`, manual browser verification of acceptance criteria, record evidence/risks, then close. Status: partial (checks done; user liked the look but requested several corrections to do in a new session). Route: inline. Evidence: `pnpm lint` OK; `pnpm build` OK; user visual feedback: "me encanta como se ve, pero quiero hacer unas cuantas correcciones".

## Log

L1 [2026-12-17] User request (verbatim):
"Mira ayer te bloqueaste y tuve que continuar con otro agente, pero dicho agente no supo implementar muy bien la solución, le pedi que arreglara el flujo unidirecional que deberia tener el carrusel, ya que cuando llega al ultimo boton - el de linkedin - se devuelve hacia el de email pero de izquierda a derecha pasando por todos los botones anteriores, cuando deberia ser un carrusel infinito que solo va de izquierda a derecha. El agente propuso e implemento un boton duplicado de email, pero honestamente no me convence mucho ese camino, puedes explorar lo que el agente hizo, busca en memoria la session_summary e información necesaria pero no toques código aun, solo explora read-only." 
(follow-up) "Me parece correcta tu propuesta de corrección, con respecto al time del carrusel yo fui el que lo dejo en 7000, asi que no lo cambies. Por favor implementa la correción propuesta, pero no rompas nada."
(follow-up) "Es perfecto, eres el mejor. Ahora vamos a pasar a algo importante, ahora si vamos a implementar la animación de las particulas en el fondo. Quiero que me des tu propuesta nivel senior para implementar dicha animación."
(follow-up) "Si me agrada esa propuesta, implementala con odd, y crea el feature-doc para que no se nos pase nada."

L2 [2026-12-17] Analysis/decision: Carousel loop fixed (kept clone-first-slide technique but single-source render, modulo tone/index, state-driven snap, no DOM mutation; AUTO_MS kept 7000). Lint+build passed. User approved. Next: particle background per spec `openspec/instructions/prompt_of_hero.md`; keep CSS background intact (`prompt_hero_background.md`); no per-frame JS particle updates; respect prefers-reduced-motion + cleanup + fallback. Implementing as ODD large/traceable task (new subsystem) with this feature-doc.


L3 [2026-12-17] Implementation: Added `particles/` (config, shaders, simulation ping-pong FBO, renderer, interaction, ParticleBackground) and wired into HeroBackground via dynamic ssr:false HeroParticles. Simulation uses curl noise + damping + origin-envelope (no teleport) and mouse repulsion+swirl. Renderer uses gl_PointCoord soft luminous dust, additive blending, depth-based size/alpha. Guards: prefers-reduced-motion (no anim), float-texture support fallback, pixelRatio cap/device-scaled count, visibility pause, ResizeObserver, full dispose. Fixed TS typing issues (seed shader/material + Texture typing) to pass build.
Evidence: `pnpm lint` exit 0; `pnpm build` exit 0 (Next 15.3.2). Visual browser check still required (motion, mouse interaction, no UI blocking, no overexposure/jumps).
Risk: item 6 (visual/animation behavior is not covered by automated tests; needs real browser verification for motion quality, interaction feel, and no UI blocking).

L4 [2026-12-17] User confirmed visual direction is liked but requested several corrections; asked to save session summary and continue corrections in a new session. Corrections not specified yet.
