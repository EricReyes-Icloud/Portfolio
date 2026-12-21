"use client";

import dynamic from "next/dynamic";

const ParticleBackground = dynamic(
  () => import("./particles/ParticleBackground").then((mod) => mod.ParticleBackground),
  { ssr: false }
);

export function HeroParticles() {
  return <ParticleBackground />;
}
