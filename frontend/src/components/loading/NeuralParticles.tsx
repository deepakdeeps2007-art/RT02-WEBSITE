import * as THREE from "three";

export interface NeuralParticlesHandle {
  points: THREE.Points;
  material: THREE.PointsMaterial;
}

export function createNeuralParticles(parent: THREE.Group, isMobile: boolean): NeuralParticlesHandle {
  const count = isMobile ? 55 : 110;
  const positions = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const r = 1.45 + Math.random() * 1.45;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    color: 0xd9b061,
    size: isMobile ? 0.045 : 0.036,
    transparent: true,
    opacity: 0.7,
  });

  const points = new THREE.Points(geo, material);
  parent.add(points);
  return { points, material };
}
