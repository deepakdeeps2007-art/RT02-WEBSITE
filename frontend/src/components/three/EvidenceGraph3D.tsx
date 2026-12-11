"use client";

import { useState } from "react";
import * as THREE from "three";
import { CyberSceneCanvas } from "./CyberSceneCanvas";

interface EvidenceGraphProps {
  requestCode: string;
  decision: string;
  confidenceScore: number;
  customerTenureDays: number;
  priorOrdersCount: number;
  priorReturnRate: number;
  orderValue: number;
  category: string;
  reasonText: string;
}

export function EvidenceGraph3D(props: EvidenceGraphProps) {
  const [selected, setSelected] = useState<string>("PROBABILITY");

  const nodes = [
    {
      id: "PROBABILITY",
      label: "Calibrated P(abusive)",
      detail: `${(props.confidenceScore * 100).toFixed(1)}% estimate (${props.decision}). Estimate only — never proof of abuse.`,
      color: props.decision === "ESCALATE" ? 0xc34d4d : props.decision === "INSPECT" ? 0xc18a35 : 0x278768,
      pos: [0, 0, 0] as [number, number, number],
    },
    {
      id: "TENURE",
      label: "Customer History",
      detail: `Tenure ${props.customerTenureDays}d · ${props.priorOrdersCount} prior orders · ${(props.priorReturnRate * 100).toFixed(0)}% return rate.`,
      color: 0x202724,
      pos: [-2.1, 0.9, 0.3] as [number, number, number],
    },
    {
      id: "PRODUCT",
      label: "Order & Product",
      detail: `₹${props.orderValue.toLocaleString()} in ${props.category}.`,
      color: 0xb88a44,
      pos: [2.1, 0.85, 0.2] as [number, number, number],
    },
    {
      id: "TEXT_NLP",
      label: "Written Reason",
      detail: `"${props.reasonText}"`,
      color: 0xd9b061,
      pos: [0, -1.35, 0.7] as [number, number, number],
    },
  ];

  const active = nodes.find((n) => n.id === selected) || nodes[0];

  return (
    <div className="space-y-3">
      <CyberSceneCanvas
        title={`3D EVIDENCE NETWORK // ${props.requestCode}`}
        subtitle="Every connected node reflects actual request data — click a node to inspect evidence"
        heightClass="h-[280px] sm:h-[320px]"
        selectedId={selected}
        onSelect={setSelected}
        sceneKey={`${props.requestCode}-${props.decision}`}
        controls={nodes.map((n) => ({ id: n.id, label: n.label }))}
        buildScene={({ root, interactiveMeshes }) => {
          const g = new THREE.Group();
          root.add(g);

          const meshes: THREE.Mesh[] = [];
          nodes.forEach((n, idx) => {
            const geo = idx === 0 ? new THREE.IcosahedronGeometry(0.55, 1) : new THREE.OctahedronGeometry(0.3, 0);
            const mat =
              idx === 0
                ? new THREE.MeshBasicMaterial({ color: n.color, wireframe: true })
                : new THREE.MeshStandardMaterial({ color: n.color, roughness: 0.35, metalness: 0.45 });
            const mesh = new THREE.Mesh(geo, mat);
            mesh.position.set(...n.pos);
            mesh.userData.nodeId = n.id;
            g.add(mesh);
            interactiveMeshes.push(mesh);
            meshes.push(mesh);

            if (idx > 0) {
              const lineGeo = new THREE.BufferGeometry().setFromPoints([
                new THREE.Vector3(0, 0, 0),
                new THREE.Vector3(...n.pos),
              ]);
              const lineMat = new THREE.LineBasicMaterial({
                color: 0x3a3028,
                transparent: true,
                opacity: 0.45,
              });
              g.add(new THREE.Line(lineGeo, lineMat));
            }
          });

          return {
            onUpdate: (elapsed, selId, hovId) => {
              g.rotation.y = Math.sin(elapsed * 0.25) * 0.22;
              meshes.forEach((m, idx) => {
                const isSel = m.userData.nodeId === selId || m.userData.nodeId === hovId;
                const sc = isSel ? 1.32 : 1.0;
                m.scale.lerp(new THREE.Vector3(sc, sc, sc), 0.15);
                m.rotation.y += idx === 0 ? 0.01 : 0.018;
              });
            },
          };
        }}
      />

      <div className="luxury-panel rounded-lg p-3.5 text-xs flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono text-[#B99552] font-semibold">{active.label}: </span>
          <span className="text-[#171717]">{active.detail}</span>
        </div>
      </div>
    </div>
  );
}
