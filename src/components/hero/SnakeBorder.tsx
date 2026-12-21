"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./ContactCarousel.module.css";

type Props = {
  tone: "orange" | "white";
};

type Point = { x: number; y: number };

const SNAKE_DURATION = 2800;
const TIP_RATIO = 0.14;
const SAMPLE_STEP = 5;

export function SnakeBorder({ tone }: Props) {
  const ref = useRef<SVGSVGElement>(null);
  const sourceRef = useRef<SVGPathElement>(null);
  const bodyRef = useRef<SVGPathElement>(null);
  const startTipRef = useRef<SVGPathElement>(null);
  const endTipRef = useRef<SVGPathElement>(null);
  const startGradientRef = useRef<SVGLinearGradientElement>(null);
  const endGradientRef = useRef<SVGLinearGradientElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const svg = ref.current;
    const parent = svg?.parentElement;
    if (!svg || !parent) return;

    const update = () => {
      const rect = parent.getBoundingClientRect();
      setBox({ w: Math.round(rect.width), h: Math.round(rect.height) });
    };

    update();
    const ro = new ResizeObserver(() => update());
    ro.observe(parent);
    return () => ro.disconnect();
  }, []);

  const { w, h } = box;

  useEffect(() => {
    const source = sourceRef.current;
    const body = bodyRef.current;
    const startTip = startTipRef.current;
    const endTip = endTipRef.current;
    const startGradient = startGradientRef.current;
    const endGradient = endGradientRef.current;
    if (
      !source ||
      !body ||
      !startTip ||
      !endTip ||
      !startGradient ||
      !endGradient ||
      !w ||
      !h
    ) {
      return;
    }

    const total = source.getTotalLength();
    if (!total) return;

    // Sample the outline once; every frame only reads/interpolates this table.
    const count = Math.max(2, Math.ceil(total / SAMPLE_STEP));
    const samples: Point[] = [];
    for (let i = 0; i <= count; i++) {
      const point = source.getPointAtLength((i / count) * total);
      samples.push({ x: point.x, y: point.y });
    }

    const pointAt = (length: number): Point => {
      const wrapped = ((length % total) + total) % total;
      const scaled = (wrapped / total) * count;
      const i = Math.min(count - 1, Math.floor(scaled));
      const mix = scaled - i;
      const a = samples[i];
      const b = samples[i + 1];
      return { x: a.x + (b.x - a.x) * mix, y: a.y + (b.y - a.y) * mix };
    };

    // Build an explicit sub-path. Wrapping across the closing point is handled
    // by pointAt(), so the segment never gets clipped like a dash pattern does.
    const arcPath = (from: number, length: number) => {
      const steps = Math.max(2, Math.ceil(length / SAMPLE_STEP));
      let d = "";
      for (let i = 0; i <= steps; i++) {
        const point = pointAt(from + (length * i) / steps);
        d += `${i === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)} `;
      }
      return d.trim();
    };

    const dash = total / 2;
    const tip = dash * TIP_RATIO;
    const reduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const started = performance.now();

    const update = (now: number) => {
      const progress = reduced ? 0 : ((now - started) % SNAKE_DURATION) / SNAKE_DURATION;
      const start = total * progress;

      body.setAttribute("d", arcPath(start + tip, dash - tip * 2));
      startTip.setAttribute("d", arcPath(start, tip));
      endTip.setAttribute("d", arcPath(start + dash - tip, tip));

      // Short chords: exact at both ends, so the fade lands on the real tips.
      const s0 = pointAt(start);
      const s1 = pointAt(start + tip);
      startGradient.setAttribute("x1", String(s0.x));
      startGradient.setAttribute("y1", String(s0.y));
      startGradient.setAttribute("x2", String(s1.x));
      startGradient.setAttribute("y2", String(s1.y));

      const e0 = pointAt(start + dash - tip);
      const e1 = pointAt(start + dash);
      endGradient.setAttribute("x1", String(e0.x));
      endGradient.setAttribute("y1", String(e0.y));
      endGradient.setAttribute("x2", String(e1.x));
      endGradient.setAttribute("y2", String(e1.y));

      if (!reduced) frame = requestAnimationFrame(update);
    };

    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [w, h]);

  const stroke = 2;
  const inset = 1;
  const rw = Math.max(0, w - inset * 2);
  const rh = Math.max(0, h - inset * 2);
  const r = Math.min(rh / 2, rw / 2);
  const cx = w / 2;
  const d =
    w > 0 && h > 0
      ? [
          `M ${cx} ${inset}`,
          `H ${w - inset - r}`,
          `A ${r} ${r} 0 0 1 ${w - inset} ${inset + r}`,
          `V ${h - inset - r}`,
          `A ${r} ${r} 0 0 1 ${w - inset - r} ${h - inset}`,
          `H ${inset + r}`,
          `A ${r} ${r} 0 0 1 ${inset} ${h - inset - r}`,
          `V ${inset + r}`,
          `A ${r} ${r} 0 0 1 ${inset + r} ${inset}`,
          "Z",
        ].join(" ")
      : "";

  const color = tone === "orange" ? "#ff8a2a" : "#ffffff";
  const glow = tone === "orange" ? "rgba(255,138,42,0.75)" : "rgba(255,255,255,0.7)";
  const baseId = `snake-${tone}-${w}-${h}`;

  return (
    <svg
      ref={ref}
      className={styles.snakeSvg}
      width={w || "100%"}
      height={h || "100%"}
      viewBox={w > 0 && h > 0 ? `0 0 ${w} ${h}` : undefined}
      aria-hidden="true"
      focusable="false"
    >
      {d && (
        <>
          <defs>
            <linearGradient
              ref={startGradientRef}
              id={`${baseId}-start`}
              gradientUnits="userSpaceOnUse"
              x1="0"
              y1="0"
              x2="1"
              y2="0"
            >
              <stop offset="0%" stopColor={color} stopOpacity="0" />
              <stop offset="100%" stopColor={color} stopOpacity="1" />
            </linearGradient>
            <linearGradient
              ref={endGradientRef}
              id={`${baseId}-end`}
              gradientUnits="userSpaceOnUse"
              x1="0"
              y1="0"
              x2="1"
              y2="0"
            >
              <stop offset="0%" stopColor={color} stopOpacity="1" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>
            <filter id={`${baseId}-glow`} x="-10%" y="-30%" width="120%" height="160%">
              <feDropShadow dx="0" dy="0" stdDeviation="2.5" floodColor={glow} floodOpacity="1" />
              <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor={glow} floodOpacity="0.6" />
            </filter>
          </defs>
          <path ref={sourceRef} d={d} fill="none" stroke="none" />
          <g filter={`url(#${baseId}-glow)`}>
            <path
              ref={startTipRef}
              d=""
              fill="none"
              stroke={`url(#${baseId}-start)`}
              strokeWidth={stroke}
              strokeLinecap="butt"
              className={styles.snakePath}
            />
            <path
              ref={bodyRef}
              d=""
              fill="none"
              stroke={color}
              strokeWidth={stroke}
              strokeLinecap="butt"
              className={styles.snakePath}
            />
            <path
              ref={endTipRef}
              d=""
              fill="none"
              stroke={`url(#${baseId}-end)`}
              strokeWidth={stroke}
              strokeLinecap="butt"
              className={styles.snakePath}
            />
          </g>
        </>
      )}
    </svg>
  );
}
