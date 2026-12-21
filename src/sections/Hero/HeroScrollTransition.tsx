"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { gsap, ensureGsapPlugins } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

type HeroScrollTransitionProps = {
  children: ReactNode;
};

export function HeroScrollTransition({ children }: HeroScrollTransitionProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    ensureGsapPlugins();

    const content = root.querySelector<HTMLElement>("[data-hero-content]");
    const background = root.querySelector<HTMLElement>("[data-hero-background]");
    if (!content || !background) return;

    if (prefersReducedMotion()) {
      const reduced = gsap.context(() => {
        gsap.set(background, { opacity: 0 });
      }, root);
      return () => reduced.revert();
    }

    const ctx = gsap.context(() => {
      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "+=180%",
          pin: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      timeline
        .to(content, { y: () => -window.innerHeight * 0.38, duration: 0.45 })
        .to(background, { opacity: 0, duration: 0.3 }, 0.45)
        .to({}, { duration: 0.25 });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} data-hero-scroll>
      {children}
    </div>
  );
}
