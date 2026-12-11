import * as THREE from "three";

export interface OrbitalRingHandle {
  mesh: THREE.Mesh;
  speedX: number;
  speedY: number;
  speedZ: number;
}

export function createOrbitalRings(parent: THREE.Group): OrbitalRingHandle[] {
  const specs = [
    { radius: 1.55, tube: 0.011, color: 0xd9b061, rx: 1.15, ry: 0.28, opacity: 0.85, sx: 0.0, sy: 0.002, sz: 0.0045 },
    { radius: 1.82, tube: 0.009, color: 0xb88a44, rx: -0.75, ry: 0.72, opacity: 0.65, sx: 0.0022, sy: 0.0, sz: -0.0032 },
    { radius: 2.08, tube: 0.008, color: 0x202724, rx: 0.42, ry: -1.05, opacity: 0.32, sx: -0.0018, sy: 0.0015, sz: 0.002 },
  ];

  return specs.map((s) => {
    const geo = new THREE.TorusGeometry(s.radius, s.tube, 8, 96);
    const mat = new THREE.MeshBasicMaterial({
      color: s.color,
      transparent: true,
      opacity: s.opacity,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.set(s.rx, s.ry, 0);
    parent.add(mesh);
    return { mesh, speedX: s.sx, speedY: s.sy, speedZ: s.sz };
  });
}
