"use client";

import * as THREE from "three";

export const SCENE_04_META = {
  id: 3,
  caption: "REQUESTS ENTER RETURNIQ",
  title: "Converging Into Neural Intelligence",
  detail: "Both return parcels enter the unified RETURNIQ intelligence chamber for fair evaluation.",
};

export const SCENE_05_META = {
  id: 4,
  caption: "AI ANALYSIS",
  title: "Structured Data + Multilingual Text Streams",
  detail: "Analysing order history, delivery context, and written return reasons.",
  stages: [
    "COLLECTING INFORMATION",
    "ANALYSING RETURN HISTORY",
    "PROCESSING CUSTOMER REASON",
    "ESTIMATING ABUSE PROBABILITY",
    "APPLYING DECISION POLICY",
  ],
};

export function buildNeuralAnalysisScene(group: THREE.Group, showStreams: boolean): (t: number) => void {
  // Champagne-gold wireframe neural core
  const coreWire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.82, 1),
    new THREE.MeshBasicMaterial({ color: 0xd9b061, wireframe: true })
  );
  group.add(coreWire);

  const innerCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.42, 0),
    new THREE.MeshStandardMaterial({ color: 0x202724, roughness: 0.4, metalness: 0.4 })
  );
  group.add(innerCore);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.22, 0.018, 8, 64),
    new THREE.MeshBasicMaterial({ color: 0xb88a44 })
  );
  ring.rotation.x = Math.PI / 2.4;
  group.add(ring);

  // Two incoming request parcels / data streams
  const leftStream = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.24, 0.24),
    new THREE.MeshStandardMaterial({ color: 0x278768, roughness: 0.35 })
  );
  const rightStream = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.24, 0.24),
    new THREE.MeshStandardMaterial({ color: 0xc18a35, roughness: 0.35 })
  );
  group.add(leftStream, rightStream);

  return (t: number) => {
    coreWire.rotation.y = t * 0.5;
    innerCore.rotation.y = -t * 0.7;
    ring.rotation.z = t * 0.4;
    const osc = showStreams ? (Math.sin(t * 2.4) + 1) * 0.5 : (t % 2) / 2;
    leftStream.position.set(-1.9 + osc * 1.15, Math.sin(t * 2) * 0.15, 0.2);
    rightStream.position.set(1.9 - osc * 1.15, -Math.sin(t * 2) * 0.15, 0.2);
  };
}

export function NeuralAnalysisStaticIllustration() {
  return (
    <svg viewBox="0 0 240 120" className="w-56 h-28 mx-auto" aria-hidden="true">
      <line x1="25" y1="60" x2="90" y2="60" stroke="#278768" strokeWidth="2" strokeDasharray="4 3" />
      <line x1="150" y1="60" x2="215" y2="60" stroke="#C18A35" strokeWidth="2" strokeDasharray="4 3" />
      <circle cx="120" cy="60" r="28" fill="#F8F6F0" stroke="#D9B061" strokeWidth="2" />
      <circle cx="120" cy="60" r="12" fill="#202724" />
    </svg>
  );
}
