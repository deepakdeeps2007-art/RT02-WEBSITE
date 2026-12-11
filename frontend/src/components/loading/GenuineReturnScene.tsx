"use client";

import * as THREE from "three";

export const SCENE_02_META = {
  id: 1,
  caption: "GENUINE CUSTOMER GRIEVANCE",
  title: "Genuine Fit or Defect Discovery",
  detail: "Customer inspects the delivered garment, finds a sizing/defect issue, and packs an honest return.",
};

export function buildGenuineReturnScene(group: THREE.Group): (t: number) => void {
  // Pedestal (Warm Ivory)
  const floor = new THREE.Mesh(
    new THREE.CylinderGeometry(1.4, 1.45, 0.08, 32),
    new THREE.MeshStandardMaterial({ color: 0xf8f6f0, roughness: 0.7 })
  );
  floor.position.set(0, -0.7, 0);
  group.add(floor);

  // Stylized customer figure (Muted Sage garment + Soft Taupe head)
  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.3, 0.72, 18),
    new THREE.MeshStandardMaterial({ color: 0x87968a, roughness: 0.5 })
  );
  torso.position.set(-0.45, -0.22, 0);
  group.add(torso);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.19, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xf4d9a0, roughness: 0.45 })
  );
  head.position.set(-0.45, 0.3, 0);
  group.add(head);

  // Open parcel + garment tag
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.32, 0.42),
    new THREE.MeshStandardMaterial({ color: 0xd9b061, roughness: 0.4, metalness: 0.25 })
  );
  box.position.set(0.45, -0.48, 0.1);
  group.add(box);

  const garment = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.24, 0),
    new THREE.MeshStandardMaterial({ color: 0x278768, wireframe: true })
  );
  garment.position.set(0.45, 0.02, 0.1);
  group.add(garment);

  return (t: number) => {
    garment.position.y = 0.02 + Math.sin(t * 2.2) * 0.12;
    garment.rotation.y = t * 0.9;
    head.rotation.z = Math.sin(t * 1.4) * 0.08;
  };
}

export function GenuineStaticIllustration() {
  return (
    <svg viewBox="0 0 240 120" className="w-56 h-28 mx-auto" aria-hidden="true">
      <circle cx="84" cy="40" r="12" fill="#F4D9A0" stroke="#202724" strokeWidth="1.5" />
      <path d="M66 84 C66 60 102 60 102 84 Z" fill="#87968A" />
      <rect x="132" y="58" width="40" height="26" rx="3" fill="#D9B061" stroke="#3A3028" strokeWidth="1.2" />
      <circle cx="152" cy="42" r="10" fill="none" stroke="#278768" strokeWidth="1.8" strokeDasharray="3 2" />
    </svg>
  );
}
