"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { SnakeBorder } from "./SnakeBorder";
import styles from "./ContactCarousel.module.css";

const EMAIL = "ereyes102504k@gmail.com";
const GITHUB_URL = "https://github.com/EricReyes-Icloud";
const LINKEDIN_URL = "https://www.linkedin.com/in/ericreyes-dev";
const CV_URL = "/docs/CV_Eric%20Reyes.pdf";
const AUTO_MS = 7000;

type Tone = "orange" | "white";

type Item = {
  key: string;
  tone: Tone;
};

const ITEMS: Item[] = [
  { key: "email", tone: "orange" },
  { key: "cv", tone: "orange" },
  { key: "github", tone: "white" },
  { key: "linkedin", tone: "white" },
];

const CLONE_INDEX = ITEMS.length; // visual-only clone of the first slide, used for the infinite loop

export function ContactCarousel() {
  const [active, setActive] = useState(0);
  const [arrowPulse, setArrowPulse] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isSnapping, setIsSnapping] = useState(false);
  const [arrowHover, setArrowHover] = useState(false);
  const [viewportWidth, setViewportWidth] = useState<number | undefined>(undefined);
  const [offsets, setOffsets] = useState<number[]>(ITEMS.map(() => 0).concat(0));
  const timerRef = useRef<number | null>(null);
  const pulseTimeoutRef = useRef<number | null>(null);
  const copiedTimeoutRef = useRef<number | null>(null);
  const snapFallbackRef = useRef<number | null>(null);
  const slideRefs = useRef<Array<HTMLDivElement | null>>([]);

  const triggerArrowPulse = useCallback(() => {
    setArrowPulse(false);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setArrowPulse(true);
        if (pulseTimeoutRef.current) window.clearTimeout(pulseTimeoutRef.current);
        pulseTimeoutRef.current = window.setTimeout(() => {
          setArrowPulse(false);
        }, 1600);
      });
    });
  }, []);

  const goToRef = useRef((dir: number, fromAuto: boolean) => {
    void dir;
    void fromAuto;
  });
  goToRef.current = (dir: number, fromAuto: boolean) => {
    // Ignore navigation while resetting from the clone back to the real first slide.
    if (isSnapping || active === CLONE_INDEX) return;
    const total = ITEMS.length;
    const resolved = active + dir;

    // Forward wrap: advance to the cloned first slide, then snap back to index 0.
    if (resolved === total) {
      if (fromAuto) triggerArrowPulse();
      setActive(CLONE_INDEX);
      if (snapFallbackRef.current) window.clearTimeout(snapFallbackRef.current);
      snapFallbackRef.current = window.setTimeout(() => {
        setActive(0);
        setIsSnapping(true);
      }, 700);
      return;
    }

    // Normal navigation within real items (keeps manual/auto behavior predictable).
    const wrapped = ((resolved % total) + total) % total;
    setActive(wrapped);
    if (fromAuto) triggerArrowPulse();
  };

  const scheduleAuto = useCallback(() => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      goToRef.current(1, true);
    }, AUTO_MS);
  }, []);

  useEffect(() => {
    scheduleAuto();
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (pulseTimeoutRef.current) window.clearTimeout(pulseTimeoutRef.current);
      if (copiedTimeoutRef.current) window.clearTimeout(copiedTimeoutRef.current);
      if (snapFallbackRef.current) window.clearTimeout(snapFallbackRef.current);
    };
  }, [scheduleAuto]);

  // After snapping to the real first slide with transition disabled, re-enable it.
  useEffect(() => {
    if (!isSnapping) return;
    const id = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setIsSnapping(false);
      });
    });
    return () => window.cancelAnimationFrame(id);
  }, [isSnapping]);

  useLayoutEffect(() => {
    const measure = () => {
      const widths = slideRefs.current.map((el) => (el ? el.offsetWidth : 0));
      const nextOffsets: number[] = [];
      let acc = 0;
      for (const w of widths) {
        nextOffsets.push(acc);
        acc += w;
      }
      setOffsets(nextOffsets);

      // On small screens, let responsive CSS control sizing; px offsets still drive the slide.
      if (window.innerWidth <= 900) {
        setViewportWidth(undefined);
        return;
      }

      const activeWidth = widths[active] ?? 0;
      if (activeWidth > 0) setViewportWidth(activeWidth);
    };

    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [active, copied]);

  const handleTrackTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
    if (e.propertyName !== "transform") return;
    if (active !== CLONE_INDEX) return;
    if (snapFallbackRef.current) window.clearTimeout(snapFallbackRef.current);
    setActive(0);
    setIsSnapping(true);
  };

  const handleNext = () => {
    goToRef.current(1, false);
    // manual change also triggers the flash so the arrow reveals as requested
    triggerArrowPulse();
    scheduleAuto();
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = EMAIL;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setCopied(true);
    if (copiedTimeoutRef.current) window.clearTimeout(copiedTimeoutRef.current);
    copiedTimeoutRef.current = window.setTimeout(() => setCopied(false), 1400);
  };

  const realIndex = active % ITEMS.length;
  const tone = ITEMS[realIndex].tone;
  const arrowToneClass = tone === "white" ? styles.arrowsWhite : styles.arrowsOrange;
  const arrowStateClass = arrowHover ? styles.arrowHover : arrowPulse ? styles.arrowFlash : "";

  const renderEmailPill = (clone: boolean) => (
    <div className={`${styles.pill} ${styles.pillDark}`}>
      <SnakeBorder tone="orange" />
      <span className={styles.emailText}>{EMAIL}</span>
      <span className={styles.emailActions}>
        <button
          type="button"
          className={styles.iconBtn}
          aria-label={clone ? "Copiar correo" : copied ? "Correo copiado" : "Copiar correo"}
          title={clone ? "Copiar" : copied ? "Copiado" : "Copiar"}
          tabIndex={clone ? -1 : undefined}
          onClick={clone ? undefined : handleCopy}
        >
          <Image src="/imgs/copiar.png" alt="" width={18} height={18} className={styles.iconImg} />
        </button>
        <a
          className={styles.iconBtn}
          aria-label="Enviar correo"
          title="Enviar correo"
          href={`mailto:${EMAIL}`}
          tabIndex={clone ? -1 : undefined}
        >
          <Image src="/imgs/enviar.png" alt="" width={18} height={18} className={styles.iconImg} />
        </a>
      </span>
    </div>
  );

  const activeOffset = offsets[Math.min(active, offsets.length - 1)] ?? 0;

  return (
    <div className={styles.wrap} aria-label="Contact actions">
      <div className={styles.viewport} style={{ width: viewportWidth ? `${viewportWidth}px` : undefined }}>
        <div
          className={styles.track}
          style={{
            transform: `translateX(-${activeOffset}px)`,
            transition: isSnapping ? "none" : undefined,
          }}
          onTransitionEnd={handleTrackTransitionEnd}
        >
          {/* Email */}
          <div
            className={styles.slide}
            aria-hidden={active !== 0}
            ref={(el) => {
              slideRefs.current[0] = el;
            }}
          >
            {renderEmailPill(false)}
          </div>

          {/* CV */}
          <div
            className={styles.slide}
            aria-hidden={active !== 1}
            ref={(el) => {
              slideRefs.current[1] = el;
            }}
          >
            <a className={`${styles.pill} ${styles.pillDark} ${styles.pillAction}`} href={CV_URL} target="_blank" rel="noopener noreferrer">
              <SnakeBorder tone="orange" />
              <span className={styles.pillLabel}>Ver CV</span>
              <Image src="/imgs/icon_pdf.png" alt="" width={40} height={40} />
            </a>
          </div>

          {/* GitHub */}
          <div
            className={styles.slide}
            aria-hidden={active !== 2}
            ref={(el) => {
              slideRefs.current[2] = el;
            }}
          >
            <a className={`${styles.pill} ${styles.pillGithub} ${styles.pillAction}`} href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
              <SnakeBorder tone="white" />
              <Image src="/imgs/githup.png" alt="" width={45} height={45} className={styles.brandIcon} />
              <span className={styles.pillLabel}>Github</span>
            </a>
          </div>

          {/* LinkedIn */}
          <div
            className={styles.slide}
            aria-hidden={active !== 3}
            ref={(el) => {
              slideRefs.current[3] = el;
            }}
          >
            <a className={`${styles.pill} ${styles.pillLinkedIn} ${styles.pillAction}`} href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">
              <SnakeBorder tone="white" />
              <Image src="/imgs/linkedin.png" alt="" width={40} height={40} className={styles.brandIcon} />
              <span className={styles.pillLabel}>LinkedIn</span>
            </a>
          </div>

          {/* Cloned email: visual-only slide for seamless forward wrap (LinkedIn -> Email). */}
          <div
            className={styles.slide}
            aria-hidden="true"
            ref={(el) => {
              slideRefs.current[CLONE_INDEX] = el;
            }}
            style={{ pointerEvents: "none" }}
          >
            {renderEmailPill(true)}
          </div>
        </div>
      </div>

      <button
        type="button"
        className={`${styles.arrow} ${arrowToneClass} ${arrowStateClass}`}
        aria-label="Siguiente"
        onClick={handleNext}
        onMouseEnter={() => setArrowHover(true)}
        onMouseLeave={() => setArrowHover(false)}
      >
        <span aria-hidden="true">{">"}</span>
      </button>
    </div>
  );
}