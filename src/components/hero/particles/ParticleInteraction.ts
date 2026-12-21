import * as THREE from "three";
import type { ParticleSimulation } from "./ParticleSimulation";

export type ParticleInteraction = {
  update: () => void;
  dispose: () => void;
};

export function createParticleInteraction(
  element: HTMLElement,
  camera: THREE.PerspectiveCamera,
  sim: ParticleSimulation
): ParticleInteraction {
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2(9999, 9999);
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const hit = new THREE.Vector3();
  let active = false;
  let inside = false;

  const onMove = (event: PointerEvent) => {
    const rect = element.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    if (width <= 0 || height <= 0) {
      inside = false;
      active = false;
      return;
    }
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    ) {
      inside = false;
      active = false;
      return;
    }
    inside = true;
    active = true;
    const x = ((event.clientX - rect.left) / width) * 2 - 1;
    const y = -(((event.clientY - rect.top) / height) * 2 - 1);
    ndc.set(x, y);
  };

  const onLeave = () => {
    inside = false;
    active = false;
  };

  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerleave", onLeave, { passive: true });
  window.addEventListener("blur", onLeave);

  const update = () => {
    if (!active || !inside) {
      sim.setMouse(9999, 9999, 0, false);
      return;
    }
    raycaster.setFromCamera(ndc, camera);
    if (raycaster.ray.intersectPlane(plane, hit)) {
      sim.setMouse(hit.x, hit.y, hit.z, true);
    } else {
      sim.setMouse(9999, 9999, 0, false);
    }
  };

  const dispose = () => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerleave", onLeave);
    window.removeEventListener("blur", onLeave);
  };

  return { update, dispose };
}
