"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap, ensureGsapPlugins } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";
import styles from "./ProjectsIntro.module.css";

export function ProjectsIntro() {
  const rootRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const title = titleRef.current;
    if (!root || !title) return;

    ensureGsapPlugins();

    if (prefersReducedMotion()) {
      const reduced = gsap.context(() => {
        gsap.set(title, { opacity: 1, y: 0 });
      }, root);
      return () => reduced.revert();
    }

    const ctx = gsap.context(() => {
      gsap.set(title, { opacity: 0, y: 24 });

      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "+=120%",
          pin: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // Longer hold so the label stays readable while the user scrubs.
      timeline
        .to(title, { opacity: 1, y: 0, duration: 0.2 })
        .to({}, { duration: 0.6 })
        .to(title, { opacity: 0, y: -24, duration: 0.2 });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={rootRef} className={styles.intro} aria-label="Proyectos">
      <h2 ref={titleRef} className={styles.title}>
        PROYECTOS
      </h2>
    </section>
  );
}
