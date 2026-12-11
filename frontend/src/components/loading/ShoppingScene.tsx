"use client";

import * as THREE from "three";

export const SCENE_01_META = {
  id: 0,
  caption: "ORDER PLACED",
  title: "Customer Places an Online Order",
  detail: "Browsing catalogue, selecting garment size, and confirming delivery.",
};

export function buildShoppingScene(group: THREE.Group): (t: number) => void {
  // Desk surface (Warm Stone / Espresso)
  const desk = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.08, 1.1),
    new THREE.MeshStandardMaterial({ color: 0xe5e0d5, roughness: 0.6 })
  );
  desk.position.set(-1.35, -0.55, 0);
  group.add(desk);

  // Stylized human character (Deep Charcoal torso + Warm Ivory head)
  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.28, 0.62, 16),
    new THREE.MeshStandardMaterial({ color: 0x202724, roughness: 0.5 })
  );
  torso.position.set(-1.7, -0.15, -0.1);
  group.add(torso);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xf4d9a0, roughness: 0.45 })
  );
  head.position.set(-1.7, 0.32, -0.1);
  group.add(head);

  // Laptop screen
  const laptop = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.32, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x3a3028, metalness: 0.3, roughness: 0.4 })
  );
  laptop.position.set(-1.25, -0.32, 0.12);
  laptop.rotation.x = -0.22;
  group.add(laptop);

  // Travelling Champagne Gold parcel + arc trail
  const parcel = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.24, 0.24),
    new THREE.MeshStandardMaterial({ color: 0xd9b061, metalness: 0.45, roughness: 0.3 })
  );
  group.add(parcel);

  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-1.1, -0.2, 0.1),
    new THREE.Vector3(0.2, 0.95, 0.2),
    new THREE.Vector3(1.5, -0.25, 0.1)
  );
  const trailGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(32));
  const trail = new THREE.Line(
    trailGeo,
    new THREE.LineBasicMaterial({ color: 0xb88a44, transparent: true, opacity: 0.7 })
  );
  group.add(trail);

  return (t: number) => {
    const u = Math.min(1, (t % 2.4) / 2.0);
    const pos = curve.getPoint(u);
    parcel.position.copy(pos);
    parcel.rotation.y = t * 1.5;
    head.rotation.y = Math.sin(t * 1.8) * 0.15;
  };
}

export function ShoppingStaticIllustration() {
  return (
    <svg viewBox="0 0 240 120" className="w-56 h-28 mx-auto" aria-hidden="true">
      <rect x="24" y="78" width="192" height="6" rx="3" fill="#E5E0D5" />
      <circle cx="62" cy="40" r="11" fill="#F4D9A0" stroke="#202724" strokeWidth="1.5" />
      <path d="M46 78 C46 58 78 58 78 78 Z" fill="#202724" />
      <rect x="86" y="56" width="28" height="20" rx="2" fill="#3A3028" />
      <path d="M118 58 Q155 20 192 60" fill="none" stroke="#D9B061" strokeWidth="2" strokeDasharray="4 3" />
      <rect x="182" y="56" width="22" height="18" rx="3" fill="#D9B061" stroke="#3A3028" strokeWidth="1.2" />
    </svg>
  );
}
