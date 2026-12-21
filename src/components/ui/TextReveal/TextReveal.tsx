"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap, ScrollTrigger, SplitText, ensureGsapPlugins } from "@/lib/gsap";
import {
  TEXT_REVEAL_CHAR_STAGGER,
  TEXT_REVEAL_DURATION,
  TEXT_REVEAL_EASE,
  TEXT_REVEAL_LINE_GAP,
  prefersReducedMotion,
} from "@/lib/motion";
import styles from "./TextReveal.module.css";

type TextRevealTag = "h1" | "h2" | "h3" | "p" | "span" | "div";
type TextRevealTrigger = "mount" | "inView";

type TextRevealProps = {
  as?: TextRevealTag;
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  trigger?: TextRevealTrigger;
  once?: boolean;
  variant?: "solid" | "outlineReveal";
};

export function TextReveal({
  as: Tag = "div",
  children,
  className,
  delay = 0,
  duration = TEXT_REVEAL_DURATION,
  trigger = "mount",
  once = true,
}: TextRevealProps) {
  const rootRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    ensureGsapPlugins();

    const ctx = gsap.context(() => {
      const split = SplitText.create(root, {
        type: "lines,chars",
        linesClass: styles.line,
        charsClass: styles.char,
        mask: "lines",
        autoSplit: true,
        onSplit(self) {
          const lines = self.lines as HTMLElement[];
          const tl = gsap.timeline({
            paused: trigger === "inView",
            delay,
            defaults: { ease: TEXT_REVEAL_EASE },
          });

          lines.forEach((line, index) => {
            const chars = Array.from(
              line.querySelectorAll<HTMLElement>(`.${styles.char}`)
            );
            if (chars.length === 0) return;

            tl.fromTo(
              chars,
              { yPercent: 120, opacity: 0 },
              {
                yPercent: 0,
                opacity: 1,
                duration,
                stagger: TEXT_REVEAL_CHAR_STAGGER,
                clearProps: "transform,opacity",
              },
              index === 0 ? 0 : `>+=${TEXT_REVEAL_LINE_GAP}`
            );
          });

          if (prefersReducedMotion()) {
            tl.progress(1).pause();
            return tl;
          }

          if (trigger === "inView") {
            ScrollTrigger.create({
              trigger: root,
              start: "top 88%",
              once,
              onEnter: () => {
                void tl.play();
              },
              onEnterBack: () => {
                if (!once) {
                  void tl.restart();
                }
              },
            });
          }

          return tl;
        },
      });

      // Hide chars until the split/onSplit timeline takes control.
      if (!prefersReducedMotion()) {
        gsap.set(root.querySelectorAll(`.${styles.char}`), {
          yPercent: 120,
          opacity: 0,
        });
      }

      return () => {
        split.revert();
      };
    }, root);

    return () => {
      ctx.revert();
    };
  }, [delay, duration, once, trigger]);

  const classes = [styles.root, className].filter(Boolean).join(" ");

  return (
    <Tag ref={rootRef as never} className={classes}>
      {children}
    </Tag>
  );
}
