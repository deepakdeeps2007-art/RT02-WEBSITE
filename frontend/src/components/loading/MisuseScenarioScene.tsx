"use client";

import * as THREE from "three";

export const SCENE_03_META = {
  id: 2,
  caption: "POTENTIAL RETURN POLICY MISUSE",
  title: "Illustrative Wardrobing Scenario",
  detail: "A respectful illustrative case where an item is worn for an event and repacked as unused.",
};

export function buildMisuseScenarioScene(group: THREE.Group): (t: number) => void {
  // Architectural event archway (Espresso & Antique Brass) to distinguish scene context respectfully
  const arch = new THREE.Mesh(
    new THREE.TorusGeometry(1.05, 0.04, 10, 48, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xb88a44, metalness: 0.55, roughness: 0.35 })
  );
  arch.position.set(0, -0.35, -0.3);
  group.add(arch);

  // Stylized figure (same neutral styling, distinguished only by motion/path)
  const figure = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.28, 0.68, 16),
    new THREE.MeshStandardMaterial({ color: 0x3a3028, roughness: 0.5 })
  );
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xf4d9a0, roughness: 0.45 })
  );
  head.position.y = 0.52;
  figure.add(body, head);
  figure.position.set(0, -0.25, 0.1);
  group.add(figure);

  // Repackaged parcel
  const parcel = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.28, 0.34),
    new THREE.MeshStandardMaterial({ color: 0xc18a35, roughness: 0.4 })
  );
  parcel.position.set(1.15, -0.45, 0.2);
  group.add(parcel);

  return (t: number) => {
    figure.position.x = Math.sin(t * 1.4) * 0.75;
    parcel.rotation.y = Math.sin(t * 1.2) * 0.25;
  };
}

export function MisuseStaticIllustration() {
  return (
    <svg viewBox="0 0 240 120" className="w-56 h-28 mx-auto" aria-hidden="true">
      <path d="M55 86 A65 55 0 0 1 185 86" fill="none" stroke="#B88A44" strokeWidth="2.5" />
      <circle cx="120" cy="42" r="11" fill="#F4D9A0" stroke="#202724" strokeWidth="1.5" />
      <path d="M104 84 C104 60 136 60 136 84 Z" fill="#3A3028" />
      <rect x="166" y="62" width="28" height="20" rx="3" fill="#C18A35" />
    </svg>
  );
}
