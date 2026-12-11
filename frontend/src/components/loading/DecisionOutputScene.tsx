"use client";

import * as THREE from "three";

export const SCENE_06_META = {
  id: 5,
  caption: "INTELLIGENCE BEHIND EVERY RETURN.",
  title: "Three-Way Cost-Sensitive Routing",
  detail: "Fair, explainable operational triage protecting genuine customers.",
};

export function buildDecisionOutputScene(group: THREE.Group): (t: number) => void {
  const pillars = [
    { x: -1.25, color: 0x278768, h: 1.05 }, // AUTO-APPROVE
    { x: 0, color: 0xc18a35, h: 0.78 }, // INSPECT
    { x: 1.25, color: 0xc34d4d, h: 0.65 }, // ESCALATE
  ];

  const meshes: THREE.Mesh[] = [];
  pillars.forEach((p) => {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, p.h, 0.42),
      new THREE.MeshStandardMaterial({ color: p.color, roughness: 0.35, metalness: 0.25 })
    );
    m.position.set(p.x, -0.5 + p.h / 2, 0);
    group.add(m);
    meshes.push(m);
  });

  return (t: number) => {
    meshes.forEach((m, idx) => {
      m.rotation.y = Math.sin(t * 1.2 + idx) * 0.18;
    });
  };
}

export function DecisionOutputBadges() {
  return (
    <div className="grid grid-cols-3 gap-2.5 max-w-md mx-auto text-center">
      <div className="rounded-lg bg-[#FFFFFF] border border-[#278768]/40 px-2.5 py-2">
        <div className="font-mono text-[10px] font-bold text-[#278768]">AUTO-APPROVE</div>
        <div className="text-[10px] text-[#69716D] mt-0.5">Genuine Case</div>
      </div>
      <div className="rounded-lg bg-[#FFFFFF] border border-[#C18A35]/40 px-2.5 py-2">
        <div className="font-mono text-[10px] font-bold text-[#C18A35]">INSPECT</div>
        <div className="text-[10px] text-[#69716D] mt-0.5">Verify Context</div>
      </div>
      <div className="rounded-lg bg-[#FFFFFF] border border-[#C34D4D]/40 px-2.5 py-2">
        <div className="font-mono text-[10px] font-bold text-[#C34D4D]">ESCALATE</div>
        <div className="text-[10px] text-[#69716D] mt-0.5">Specialist Review</div>
      </div>
    </div>
  );
}
