import * as THREE from "three";
import type { ParticleConfig } from "./config";
import { simulationTextureSize } from "./config";
import { renderFragmentShader, renderVertexShader } from "./ParticleShaders";
import type { ParticleSimulation } from "./ParticleSimulation";

export type ParticleRenderer = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  points: THREE.Points;
  material: THREE.ShaderMaterial;
  updateSize: (width: number, height: number) => void;
  dispose: () => void;
};

export function createParticleRenderer(
  sim: ParticleSimulation,
  config: ParticleConfig
): ParticleRenderer {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.set(0, 0, 5.2);
  camera.lookAt(0, 0, 0);

  const texSize = simulationTextureSize(config.particleCount);
  const count = texSize * texSize;
  const geometry = new THREE.BufferGeometry();

  // Reference UV per particle to sample simulation textures.
  const uvs = new Float32Array(count * 2);
  const randoms = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const x = (i % texSize) / texSize;
    const y = Math.floor(i / texSize) / texSize;
    uvs[i * 2] = x + 0.5 / texSize;
    uvs[i * 2 + 1] = y + 0.5 / texSize;
    randoms[i] = Math.random();
  }
  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geometry.setAttribute("aRandom", new THREE.BufferAttribute(randoms, 1));
  // Dummy position attribute (required by some renderers); real pos comes from texture.
  geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  geometry.setDrawRange(0, config.particleCount);

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uPositions: { value: sim.getPositionTexture() },
      uPointSize: { value: config.particleSize },
      uPixelRatio: { value: 1 },
      uDepthRange: { value: config.depthRange },
      uOpacity: { value: config.opacity },
    },
    vertexShader: renderVertexShader,
    fragmentShader: renderFragmentShader,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  scene.add(points);

  const updateSize = (width: number, height: number) => {
    camera.aspect = width / Math.max(height, 1);
    camera.updateProjectionMatrix();
  };

  const dispose = () => {
    geometry.dispose();
    material.dispose();
  };

  return { scene, camera, points, material, updateSize, dispose };
}
