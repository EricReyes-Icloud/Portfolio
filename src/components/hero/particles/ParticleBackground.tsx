"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { resolveParticleConfig } from "./config";
import { createParticleInteraction } from "./ParticleInteraction";
import { createParticleRenderer } from "./ParticleRenderer";
import { createParticleSimulation } from "./ParticleSimulation";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function supportsFloatTextures(renderer: THREE.WebGLRenderer): boolean {
  const gl = renderer.getContext();
  // WebGL2 supports float/half-float render targets in common cases; probe extension for WebGL1.
  if (renderer.capabilities.isWebGL2) return true;
  return !!(gl.getExtension("OES_texture_float") || gl.getExtension("OES_texture_half_float"));
}

export function ParticleBackground() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    if (prefersReducedMotion()) {
      // Respect reduced motion: no animated simulation.
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const dpr = window.devicePixelRatio || 1;
    const config = resolveParticleConfig(width, dpr);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return; // WebGL unavailable: keep CSS background only.
    }

    if (!supportsFloatTextures(renderer)) {
      renderer.dispose();
      return; // Controlled fallback: no particles, CSS background remains.
    }

    renderer.setPixelRatio(Math.min(dpr, config.pixelRatioCap));
    renderer.setSize(width, height, false);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const sim = createParticleSimulation(renderer, config);
    const view = createParticleRenderer(sim, config);
    view.updateSize(width, height);
    view.material.uniforms.uPixelRatio.value = Math.min(dpr, config.pixelRatioCap);

    const interaction = createParticleInteraction(renderer.domElement, view.camera, sim);

    let raf = 0;
    let running = true;
    let inViewport = true;
    let last = performance.now();
    let elapsed = 0;

    const renderFrame = (time: number) => {
      const delta = Math.min((time - last) / 1000, 0.05);
      last = time;
      elapsed += delta;
      interaction.update();
      sim.step(delta, elapsed);
      // ensure renderer samples latest position texture
      view.material.uniforms.uPositions.value = sim.getPositionTexture();
      renderer.render(view.scene, view.camera);
    };

    // Draw one static frame (positions initialized) then animate.
    renderFrame(performance.now());

    const loop = (time: number) => {
      if (!running) return;
      renderFrame(time);
      raf = window.requestAnimationFrame(loop);
    };

    const syncRunning = () => {
      const shouldRun = inViewport && !document.hidden;
      if (shouldRun === running) return;
      running = shouldRun;
      if (running) {
        last = performance.now();
        raf = window.requestAnimationFrame(loop);
      } else {
        window.cancelAnimationFrame(raf);
      }
    };

    raf = window.requestAnimationFrame(loop);

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, config.pixelRatioCap));
      view.updateSize(w, h);
      view.material.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, config.pixelRatioCap);
    };

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null;
    if (ro) ro.observe(container);
    window.addEventListener("resize", onResize);

    // Stop simulating 10k particles once the hero has scrolled away.
    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(([entry]) => {
            inViewport = entry?.isIntersecting ?? true;
            syncRunning();
          })
        : null;
    if (io) io.observe(container);

    const onVisibility = () => syncRunning();
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      running = false;
      window.cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", onResize);
      if (io) io.disconnect();
      if (ro) ro.disconnect();
      interaction.dispose();
      view.dispose();
      sim.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} aria-hidden="true" style={{ position: "absolute", inset: 0, zIndex: 1, pointerEvents: "none" }} />;
}
