import * as THREE from "three";
import type { ParticleConfig } from "./config";
import { simulationTextureSize } from "./config";
import {
  positionSimulationFragmentShader,
  simulationVertexShader,
  velocitySimulationFragmentShader,
} from "./ParticleShaders";

type SimUniforms = {
  uTime: { value: number };
  uDelta: { value: number };
  uFlowSpeed: { value: number };
  uNoiseStrength: { value: number };
  uDamping: { value: number };
  uInteractionRadius: { value: number };
  uInteractionStrength: { value: number };
  uMouse: { value: THREE.Vector3 };
  uMouseActive: { value: number };
};

export type ParticleSimulation = {
  size: number;
  count: number;
  getPositionTexture: () => THREE.Texture;
  uniforms: SimUniforms;
  step: (delta: number, time: number) => void;
  setMouse: (x: number, y: number, z: number, active: boolean) => void;
  dispose: () => void;
};

function createRenderTarget(size: number): THREE.WebGLRenderTarget {
  return new THREE.WebGLRenderTarget(size, size, {
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    format: THREE.RGBAFormat,
    type: THREE.FloatType,
    depthBuffer: false,
    stencilBuffer: false,
  });
}

function fillInitialTextures(size: number, count: number, depthRange: number) {
  const total = size * size * 4;
  const positions = new Float32Array(total);
  const velocities = new Float32Array(total);
  const origins = new Float32Array(total);

  // Gaussian-ish distribution via Box-Muller, elongated horizontally.
  const randn = () => {
    let u = 0;
    let v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  };

  for (let i = 0; i < size * size; i++) {
    const i4 = i * 4;
    const active = i < count;

    // Elongated horizontal stream: wide X, tighter Y, layered Z.
    const gx = randn();
    const gy = randn();
    const gz = randn();
    const leftStretch = 1.4; // keep left side as tuned
    const rightStretch = 1.15; // slightly denser on right (photo side)
    const xBase = gx * 1.55; // horizontal spread
    const x = xBase < 0 ? xBase * leftStretch : xBase * rightStretch;
    const yBase = gy * 0.38;
    // Wavy/asymmetric silhouette and softer edges.
    const wave = Math.sin(x * 0.7) * 0.18 + Math.sin(x * 1.7 + 0.8) * 0.08;
    const xLimit = x < 0 ? 3.4 * leftStretch : 3.4 * rightStretch;
    const edgeFade = 1.0 - Math.min(1.0, Math.abs(x) / xLimit);
    const y = (yBase + wave) * (0.65 + 0.35 * edgeFade);
    const z = gz * depthRange * 0.45;

    const px = active ? x : 9999;
    const py = active ? y : 9999;
    const pz = active ? z : 9999;

    positions[i4] = px;
    positions[i4 + 1] = py;
    positions[i4 + 2] = pz;
    positions[i4 + 3] = 1;

    origins[i4] = px;
    origins[i4 + 1] = py;
    origins[i4 + 2] = pz;
    origins[i4 + 3] = 1;

    // Small initial drift so motion starts organically.
    velocities[i4] = active ? (Math.random() - 0.5) * 0.02 : 0;
    velocities[i4 + 1] = active ? (Math.random() - 0.5) * 0.02 : 0;
    velocities[i4 + 2] = active ? (Math.random() - 0.5) * 0.02 : 0;
    velocities[i4 + 3] = 1;
  }

  const posTex = new THREE.DataTexture(positions, size, size, THREE.RGBAFormat, THREE.FloatType);
  posTex.needsUpdate = true;
  const velTex = new THREE.DataTexture(velocities, size, size, THREE.RGBAFormat, THREE.FloatType);
  velTex.needsUpdate = true;
  const originTex = new THREE.DataTexture(origins, size, size, THREE.RGBAFormat, THREE.FloatType);
  originTex.needsUpdate = true;
  return { posTex, velTex, originTex };
}

export function createParticleSimulation(
  renderer: THREE.WebGLRenderer,
  config: ParticleConfig
): ParticleSimulation {
  const size = simulationTextureSize(config.particleCount);
  const count = config.particleCount;
  const { posTex, velTex, originTex } = fillInitialTextures(size, count, config.depthRange);

  let posRT1 = createRenderTarget(size);
  let posRT2 = createRenderTarget(size);
  let velRT1 = createRenderTarget(size);
  let velRT2 = createRenderTarget(size);

  const simScene = new THREE.Scene();
  const simCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const simGeom = new THREE.PlaneGeometry(2, 2);

  const velUniforms: SimUniforms & { uOrigins: { value: THREE.Texture }; uPositions: { value: THREE.Texture }; uVelocities: { value: THREE.Texture } } = {
    uPositions: { value: posTex as THREE.Texture },
    uVelocities: { value: velTex as THREE.Texture },
    uOrigins: { value: originTex as THREE.Texture },
    uTime: { value: 0 },
    uDelta: { value: 0 },
    uFlowSpeed: { value: config.flowSpeed },
    uNoiseStrength: { value: config.noiseStrength },
    uDamping: { value: config.damping },
    uInteractionRadius: { value: config.interactionRadius },
    uInteractionStrength: { value: config.interactionStrength },
    uMouse: { value: new THREE.Vector3(9999, 9999, 0) },
    uMouseActive: { value: 0 },
  };

  const posUniforms = {
    uPositions: { value: posTex as THREE.Texture },
    uVelocities: { value: velTex as THREE.Texture },
    uDelta: { value: 0 },
  };

  const velMat = new THREE.ShaderMaterial({
    uniforms: velUniforms,
    vertexShader: simulationVertexShader,
    fragmentShader: velocitySimulationFragmentShader,
  });
  const posMat = new THREE.ShaderMaterial({
    uniforms: posUniforms,
    vertexShader: simulationVertexShader,
    fragmentShader: positionSimulationFragmentShader,
  });

  const simMesh = new THREE.Mesh(simGeom, velMat);
  simScene.add(simMesh);

  // Seed both RTs with initial data via a simple copy shader.
  const seedUniform = { uTex: { value: posTex as THREE.Texture } };
  const seedMat = new THREE.ShaderMaterial({
    uniforms: seedUniform,
    vertexShader: simulationVertexShader,
    fragmentShader: /* glsl */ `
      uniform sampler2D uTex;
      varying vec2 vUv;
      void main() { gl_FragColor = texture2D(uTex, vUv); }
    `,
  });
  simMesh.material = seedMat;
  seedUniform.uTex.value = posTex;
  renderer.setRenderTarget(posRT1);
  renderer.render(simScene, simCamera);
  renderer.setRenderTarget(posRT2);
  renderer.render(simScene, simCamera);
  seedUniform.uTex.value = velTex;
  renderer.setRenderTarget(velRT1);
  renderer.render(simScene, simCamera);
  renderer.setRenderTarget(velRT2);
  renderer.render(simScene, simCamera);
  seedMat.dispose();
  simMesh.material = velMat;
  renderer.setRenderTarget(null);

  const step = (delta: number, time: number) => {
    const dt = Math.min(delta, 0.033);
    velUniforms.uDelta.value = dt;
    velUniforms.uTime.value = time;
    posUniforms.uDelta.value = dt;

    // Velocity pass: read pos/vel from current RTs, write next vel.
    velUniforms.uPositions.value = posRT1.texture;
    velUniforms.uVelocities.value = velRT1.texture;
    simMesh.material = velMat;
    renderer.setRenderTarget(velRT2);
    renderer.render(simScene, simCamera);

    // Position pass: read pos + next vel, write next pos.
    posUniforms.uPositions.value = posRT1.texture;
    posUniforms.uVelocities.value = velRT2.texture;
    simMesh.material = posMat;
    renderer.setRenderTarget(posRT2);
    renderer.render(simScene, simCamera);

    renderer.setRenderTarget(null);

    // Swap.
    let tmp = posRT1; posRT1 = posRT2; posRT2 = tmp;
    tmp = velRT1; velRT1 = velRT2; velRT2 = tmp;
  };

  const setMouse = (x: number, y: number, z: number, active: boolean) => {
    velUniforms.uMouse.value.set(x, y, z);
    velUniforms.uMouseActive.value = active ? 1 : 0;
  };

  const getPositionTexture = () => posRT1.texture;

  const dispose = () => {
    posRT1.dispose();
    posRT2.dispose();
    velRT1.dispose();
    velRT2.dispose();
    simGeom.dispose();
    velMat.dispose();
    posMat.dispose();
    posTex.dispose();
    velTex.dispose();
    originTex.dispose();
  };

  return { size, count, getPositionTexture, uniforms: velUniforms, step, setMouse, dispose };
}
