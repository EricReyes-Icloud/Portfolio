export type ParticleConfig = {
  particleCount: number;
  particleSize: number;
  flowSpeed: number;
  noiseStrength: number;
  interactionRadius: number;
  interactionStrength: number;
  damping: number;
  opacity: number;
  depthRange: number;
  pixelRatioCap: number;
};

const desktop: ParticleConfig = {
  particleCount: 15000,
  particleSize: 2.0,
  flowSpeed: 0.6,
  noiseStrength: 1.0,
  interactionRadius: 0.55,
  interactionStrength: 6.5,
  damping: 0.94,
  opacity: 0.72,
  depthRange: 1.6,
  pixelRatioCap: 1.75,
};

const mobile: ParticleConfig = {
  particleCount: 4000,
  particleSize: 1.8,
  flowSpeed: 0.5,
  noiseStrength: 0.85,
  interactionRadius: 0.78,
  interactionStrength: 5.0,
  damping: 0.94,
  opacity: 0.68,
  depthRange: 1.2,
  pixelRatioCap: 1.25,
};

export function resolveParticleConfig(width: number, dpr: number): ParticleConfig {
  const isMobile = width < 768 || dpr > 2.2;
  const base = isMobile ? mobile : desktop;
  // Scale count down for very small/hi-dpr devices to keep stable FPS.
  const scale = width < 480 ? 0.6 : width < 768 ? 0.75 : 1;
  const count = Math.floor(base.particleCount * scale);
  return { ...base, particleCount: count };
}

export function simulationTextureSize(particleCount: number): number {
  return Math.ceil(Math.sqrt(particleCount));
}
