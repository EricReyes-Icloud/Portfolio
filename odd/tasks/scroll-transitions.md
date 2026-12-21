# Scroll transitions — Hero → Proyectos

Branch: `feat/scroll-transitions` | Delivery: `ask-on-risk` | Runner: `pnpm lint && pnpm build`

## Specs

**S1. El contenido flota hacia arriba, el ambiente se queda.**
> "Al hacer scroll los textos, el carrusel, el header y mi foto iran subiendo, pero las particulas y el fondo degradado se mantendrán un tiempo mas hasta que el usuario haga sufiente scroll"

Alcance: animar `.content` (eyebrow, nav, título, descripción, carrusel y foto) en Y. No animar `HeroBackground`.
Aceptación: el contenido completa su salida de pantalla antes de que arranque el fade; el fondo permanece visible durante TODO el recorrido del contenido. Sin tramo donde el contenido quede detenido a media pantalla.
Check: inspección visual con scroll parcial; `pnpm build`.

**S2. Después se apaga el ambiente.**
> "y en ese momento las particulas y el fondo se desvaneceran dejando la pantalla completamente del color mas oscuro del fondo anterior. Es decir los elementos van a ir arriba haciendo la ilusión de que estan flotando y despues de que hayan subido ahi si desvaneceran el fondo y las particulas dejando la pantalla oscura"

Alcance: opacidad de `HeroBackground` (capas de gradiente + canvas de partículas) de 1 a 0, en un segmento posterior al de S1.
Aceptación: el fondo termina en `#050607` (`--color-bg`) plano, sin partículas visibles, y el orden de fases es contenido → ambiente.
Check: inspección visual con scroll; `pnpm build`.

**S3. El scroll es el único director.**
> "esto mientras el usuario va haciendo scroll, de esa manera tendremos transiciones separadas y eso lo hará mas cinematográfico. [...] Todo esto ocurrirá mientras el usuario hace scroll, el usuario controla las transiciones."

Alcance: `ScrollTrigger` con `pin` + `scrub` (sin autoplay por tiempo). Fases separadas dentro de un mismo timeline.
Aceptación: avanzar/retroceder el scroll muestra/oculta cada fase de forma reversible. `prefers-reduced-motion` renderiza el estado final sin pin.
Check: scroll adelante y atrás en navegador.

**S4. "PROYECTOS" es una sección independiente, blanca y en Geist.**
> "No el texto PROYECTOS en el centro debe ser una sección aparte que es predecesora de cada proyecto. Y el texto debe ser de color blanco"
> "No es solo una, es una presentación a lo que sigue, asi que si, dejala como seccion independiente, una simple seccion con fondo totalmente oscuro, el texto PROYECTOS en blanco y con la tipografia de Geist igual que el texto "Eric Reyes" del hero."

Alcance: sección nueva con fondo `--color-bg`, texto centrado "PROYECTOS", `font-weight: 600`, `--text-display-size`, `--text-display-line`, `--text-display-tracking`, color `--color-text` (blanco del proyecto). Una sola sección, no una por proyecto.
Aceptación: sección aparte entre Hero y los proyectos; tipografía idéntica al título del Hero.
Check: inspección visual; `pnpm build`.

**S5. El texto aparece y se va con el scroll.**
> "Despues de que la pantalla este totalmente oscura, aparecerá en el centro un texto grande que diga "PROYECTOS" y mientras el usuario sigue haciendo scroll ese texto se desvanecerá dejando otra vez la pantalla oscura. Esas son las transiciones que necesitamos antes de empezar con las secciones correspondientes de cada proyecto."

Alcance: timeline propio con scrub: fade in, hold, fade out; al terminar queda la pantalla oscura.
Aceptación: reversible con el scroll; estado final sin texto visible. El hold con el texto a opacity 1 debe ser suficiente para leerlo sin que el scroll lo pase de golpe.
Check: scroll adelante y atrás en navegador.

## Tasks

- T1 [S1-S3] inline — registrar GSAP de forma centralizada, timeline Hero con pin/scrub, pausar RAF fuera de viewport — ✅ corregido 2026-12-21 (ver Log); `pnpm lint` + `pnpm build` OK
- T2 [S4-S5] inline — sección `ProjectsIntro` con timeline propio — ✅ ajustado 2026-12-21 (ver Log); `pnpm lint` + `pnpm build` OK
- T3 [S1-S5] inline — wiring en `page.tsx`, `pnpm lint` + `pnpm build`, cierre — ✅ `pnpm lint` + `pnpm build` OK; HTML prerender contiene "PROYECTOS"

Rutas declaradas: inline en las tres tareas. No hay writer trigger (sin unidades paralelas independientes de varias minutes; el cambio está acoplado al Hero recién calibrado y el parent tiene el contexto completo). No hay explorer trigger (mapa cerrado en 3 batches). No hay verification trigger (Risk: none).

## Log

**L1.** Al hacer scroll los textos, el carrusel, el header y mi foto iran subiendo, pero las particulas y el fondo degradado se mantendrán un tiempo mas hasta que el usuario haga sufiente scroll y en ese momento las particulas y el fondo se desvaneceran dejando la pantalla completamente del color mas oscuro del fondo anterior. Es decir los elementos van a ir arriba haciendo la ilusión de que estan flotando y despues de que hayan subido ahi si desvaneceran el fondo y las particulas dejando la pantalla oscura, esto mientras el usuario va haciendo scroll, de esa manera tendremos transiciones separadas y eso lo hará mas cinematográfico. Despues de que la pantalla este totalmente oscura, aparecerá en el centro un texto grande que diga "PROYECTOS" y mientras el usuario sigue haciendo scroll ese texto se desvanecerá dejando otra vez la pantalla oscura. Esas son las transiciones que necesitamos antes de empezar con las secciones correspondientes de cada proyecto. Todo esto ocurrirá mientras el usuario hace scroll, el usuario controla las transiciones.

**2026-12-21** — No el texto PROYECTOS en el centro debe ser una sección aparte que es predecesora de cada proyecto. Y el texto debe ser de color blanco, y aqui me llega una duda que necesito me respondas, recuerdas que habiamos integrado en el repositorio las tipografias que ibamos a usar, dime si el hero ya tiene dichas tipografias o aun no.

**2026-12-21** — No es solo una, es una presentación a lo que sigue, asi que si, dejala como seccion independiente, una simple seccion con fondo totalmente oscuro, el texto PROYECTOS en blanco y con la tipografia de Geist igual que el texto "Eric Reyes" del hero. Ahora ya teniendo todo claro - avisame si tienes mas dudas - dame tu propuesta nivel senior para implementar estas transiciones con ODD.

**2026-12-21** — Si me parece excelente, empecemos a implementarla.

**2026-12-21** — Decisión: Hero queda congelado; el pulido premium de cada sección se difiere al final. El Hero se mantiene como server component y se envuelve con un cliente delgado (`HeroScrollTransition`). Se usa IntersectionObserver en `ParticleBackground` para pausar el RAF fuera de viewport en vez de prop-drilling de un flag `active` (misma intención de performance, menos acoplamiento). Ruta: direct inline.

**2026-12-21** — T1 completado. `src/lib/gsap.ts` centraliza el registro; `TextReveal` lo consume. `HeroScrollTransition` fija el Hero con `pin` y hace scrub en dos segmentos: contenido `y: 0 → -38svh` (0–0.45) y fondo `opacity: 1 → 0` (0.45–0.75), más 0.25 de hold oscuro. `end: +=180%`, `scrub: true`, `anticipatePin: 1`. Reduced motion sets fondo en 0 sin pin. `ParticleBackground` pausa el RAF con IntersectionObserver. Verificación: `pnpm lint` OK, `pnpm build` OK. RDD assess (con `--untracked-scope=exclude`): `risk: medium`, `review_due: false`, `under_budget` → sin revisión nativa; queda pendiente hasta un commit high-risk o pedido explícito. Risk: none. ⚠️ Falta QA visual con scroll real y calibración de distancias/intensidad.

**2026-12-21** — T2 completado. `ProjectsIntro` es sección aparte, pin + scrub con `end: +=120%`: fade in 0–0.3, hold 0.3–0.7, fade out 0.7–1.0 con `y: +24 → 0 → -24`. Fondo `--color-bg`, texto "PROYECTOS" centrado en `--color-text` con los mismos tokens de Geist que "Eric Reyes" (`font-weight: 600`). Reduced motion deja el texto visible sin pin. Verificación: `pnpm lint` OK, `pnpm build` OK. RDD assess: `risk: medium`, `review_due: false`, `under_budget` → sin revisión nativa. Risk: none. ⚠️ Falta QA visual.

**2026-12-21** — Cierre T3. `pnpm lint` OK; `pnpm build` OK; `.next/server/app/index.html` contiene "PROYECTOS" (SSR confirmado). Work-unit commits: `5d3e864` (Hero), `d37e132` (ProjectsIntro). Quedan fuera del cambio, sin tocar: `eslint.config.mjs`, `src/app/layout.tsx`, `src/styles/globals.css` (modificaciones previas del usuario) y el resto de archivos untracked. Sin push/PR. Risk: none. ⚠️ Pendiente: QA visual en navegador (no hay runner de browser en el proyecto) y calibración de `end` (180% / 120%), desplazamiento `-38svh` y intensidad del fade con feedback del usuario.

**2026-12-21** — Reporte del usuario (verbatim): "Umm, quedo bien parcialmente, pero tenemos detalles por solucionar: 1. Primero se estan desvaneciendo las particulas y el fondo, antes de que suban los elementos del hero, en realidad los elementos suben pero se quedan detenidos a la mitad y en ese instante las particulas y el fondo desparacen y despues los elementos terminan de subir. Eso no debe ser asi, los elementos deben seguir su recorrido completo hacia arriba manteniendo el fondo un tiempo y mientras se sigue haciendo scroll ahi si se desvanecen y continua la transición. Verifica por qué ocurre esto y cómo solucionarlo."

**2026-12-21** — Causa raíz verificada con node sobre GSAP: el timeline era correctamente secuencial (`0–0.45` contenido, `0.45–0.75` fade, `0.75–1.0` hold), pero el contenido sólo subía `-38svh` y se detenía en el 45% del scroll todavía visible; el fade ocurría con el contenido quieto y luego había un tramo muerto de 0.25. Al soltarse el pin, el scroll natural daba la sensación de que "terminaba de subir". Corrección en `HeroScrollTransition.tsx`: `yPercent: -100` (salida completa, relativa al propio elemento, sin depender de `window.innerHeight`), contenido `0–0.6`, fade `0.6–0.9`, hold `0.9–1.0`; se quitó `invalidateOnRefresh` para evitar regrabar valores de inicio durante un refresh a mitad de scroll. Verificado con node: `[{start:0,end:0.6},{start:0.6,end:0.9},{start:0.9,end:1}]`. `pnpm lint` OK, `pnpm build` OK. Sin commit (fix chico, no pedido). Risk: none. ✅ Confirmado visualmente por el usuario: "Es perfectos, solucionado."

**2026-12-21** — Reporte del usuario (verbatim): "Ahora sigamos con el siguiente detalle: Haz que la palabra proyectos dure mas tiempo visible para que el usuario pueda leerla mejor y no se le pase."

**2026-12-21** — Ajuste en `ProjectsIntro.tsx`: fade in `0.3 → 0.2`, hold `0.4 → 0.6`, fade out `0.3 → 0.2`. El texto llega a opacity 1 antes y se sostiene el 60% del timeline (72vh de scroll con `end: +=120%`) en vez del 40% anterior (48vh). `end` se deja intacto para no alterar la distancia total ya calibrada. Verificado con node: `[{start:0,end:0.2},{start:0.2,end:0.8},{start:0.8,end:1}]`; `pnpm lint` OK, `pnpm build` OK. Sin commit (ajuste chico, no pedido). Risk: none. ✅ Confirmado visualmente por el usuario: "Es bellisimo".

**2026-12-21** — Reporte del usuario (verbatim): "Ahora un unico detalle, tenemos un scroll horizontal que arruina la vista de la pantalla, parece que algo esta ocupando mas espacio de la pantalla horizontal y por eso aparece, explora que puede ser y solucionemoslo por favor."

**2026-12-21** — Exploración: se descartaron los contenedores internos (`.hero` y `.intro` con `overflow: clip`; `.viewport` del carrusel con `overflow: hidden` + `min-width: 0`; `.wrap` con `width: min(..., 100%)`; `.snakeSvg` con `max-width: 100%` global; `.portrait` anclado por `right` + `margin-right`, se desplaza a la izquierda). No hay browser runner ni navegador headless en el entorno para medir `scrollWidth`. Conclusión: el desborde se propaga desde el documento a través de los `.pin-spacer` que ScrollTrigger crea (~300vh de padding entre ambos pin). Fix en `src/styles/globals.css`: `overflow-x: clip` en `html, body` (clip, no hidden, para no crear un scroll container que interfiera con el `position: fixed` del pin). `pnpm lint` OK, `pnpm build` OK. Sin commit (fix chico, no pedido). ✅ Confirmado visualmente por el usuario: "Excelente bien hecho". Risk: none.

**2026-12-21** — Usuario: "demosle estilo al scroll vertical, hagamoslo oscuro minimalista y premium, dame tu propuesta de cómo debería verse antes de implementarlo." Se entregó propuesta SIN implementar (ODD authorize: pedido de propuesta es read-only): track `#050607`, thumb derivado de `--color-text` al 24% sobre `--color-bg` (hover 40%), cajón de 10px con border 2px + `background-clip: padding-box` (visible ~6px, ~8px en hover), `border-radius: 999px`, corner del color del track; Firefox con `scrollbar-width: thin` + `scrollbar-color`. Descartado ocultarlo (el thumb es la única señal de progreso en un sitio scroll-driven) y auto-hide con JS (parpadeo con `scrub`). Usuario aprobó: "Si me parece perfecto, implementalo por favor."

**2026-12-21** — Implementado el scrollbar en `src/styles/globals.css` (bloque nuevo al final, sin tocar los cambios previos del usuario). Verificación estructural: las reglas aparecen en `.next/static/css/*.css` (`scrollbar-width:thin`, `scrollbar-color:color-mix(...)`, `::-webkit-scrollbar{width:10px}`, `::-webkit-scrollbar-thumb{...background-clip:padding-box;border:2px solid var(--color-bg);border-radius:999px}`). `pnpm lint` OK, `pnpm build` OK. Sin commit (cambio chico, no pedido). ⚠️ Falta confirmación visual del usuario. Risk: none.

**2026-12-21** — Incidente git (read-only, diagnosticado sin mutar): el usuario hizo `git stash` en esta rama, pasó a `main`, commiteó y pusheó `2bb5b67` (30 archivos antes untracked) y al volver aplicó el stash. `stash` no incluye untracked; esos archivos viajaron a `main` y git los quitó del worktree al volver. Nada se perdió. Usuario autorizó: "Si concuerdo, hagamos merge."

**2026-12-21** — Merge de `main` dentro de `feat/scroll-transitions`: `ca26471 Merge branch 'main' into feat/scroll-transitions`. Precheck: intersección vacía entre los 6 archivos modificados localmente y los 30 que traía `main`. Merge sin conflictos. Recuperados `AGENTS.md`, `odd/tasks/hero-particles.md`, `openspec/*`, `public/*` (fuentes, imágenes, PDF), `ContactCarousel.*`, `HeroBackground.module.css`, `HeroParticles.tsx`, `SnakeBorder.tsx`, módulos `particles/*`, `TextReveal.module.css`, `lib/motion.ts`, `src/sections/Hero/Hero.module.css`, `tsconfig.tsbuildinfo`. Verificado: `pnpm lint` OK; `pnpm build` OK (8 páginas, `/` 61.9 kB / 163 kB First Load JS). `HeroParticles` de main es un wrapper dinámico del mismo `ParticleBackground` de esta rama: no hay doble sistema. Los 6 cambios locales siguen intactos; `stash@{0}` se conserva como respaldo (no se droppeó). Sin push/PR. Risk: none.
