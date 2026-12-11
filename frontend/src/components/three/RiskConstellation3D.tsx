"use client";

import { useState } from "react";
import * as THREE from "three";
import { CyberSceneCanvas } from "./CyberSceneCanvas";

interface ConstellationProps {
  templateCount: number;
  categoryCount: number;
  alertCount: number;
  topCategory: string;
  topTemplate: string;
}

export function RiskConstellation3D(props: ConstellationProps) {
  const [selected, setSelected] = useState<string>("HUB");

  const nodes = [
    {
      id: "HUB",
      label: "Risk Constellation Hub",
      detail: `Synthesises ${props.alertCount} prioritized alerts without treating any single signal as proof of fraud.`,
      color: 0xd9b061,
      pos: [0, 0, 0] as [number, number, number],
    },
    {
      id: "TEMPLATES",
      label: `Repeated Text (${props.templateCount})`,
      detail: props.topTemplate
        ? `Top repeated template: "${props.topTemplate}"`
        : "Monitors identical multi-account return phrasing.",
      color: 0xc18a35,
      pos: [-2.1, 0.85, 0.4] as [number, number, number],
    },
    {
      id: "CATEGORIES",
      label: `Category Signals (${props.categoryCount})`,
      detail: `Highest flagged category rate: ${props.topCategory}.`,
      color: 0x5b4632,
      pos: [2.1, 0.75, 0.3] as [number, number, number],
    },
    {
      id: "QUEUE",
      label: `Review Queue (${props.alertCount})`,
      detail: `${props.alertCount} cases routed to INSPECT/ESCALATE for human specialist verification.`,
      color: 0xc34d4d,
      pos: [0, -1.3, 0.8] as [number, number, number],
    },
  ];

  const active = nodes.find((n) => n.id === selected) || nodes[0];

  return (
    <div className="space-y-3">
      <CyberSceneCanvas
        title="3D RISK CONSTELLATION // MULTI-SIGNAL PATTERN NETWORK"
        subtitle="Explore connected risk indicators — model estimates risk, never accuses customers automatically"
        heightClass="h-[280px] sm:h-[310px]"
        selectedId={selected}
        onSelect={setSelected}
        sceneKey={`${props.templateCount}-${props.alertCount}`}
        controls={nodes.map((n) => ({ id: n.id, label: n.label }))}
        buildScene={({ root, interactiveMeshes }) => {
          const g = new THREE.Group();
          root.add(g);

          const meshes: THREE.Mesh[] = [];
          nodes.forEach((n, idx) => {
            const geo = idx === 0 ? new THREE.DodecahedronGeometry(0.5, 0) : new THREE.OctahedronGeometry(0.3, 0);
            const mat =
              idx === 0
                ? new THREE.MeshBasicMaterial({ color: n.color, wireframe: true })
                : new THREE.MeshStandardMaterial({ color: n.color, roughness: 0.35, metalness: 0.45 });
            const m = new THREE.Mesh(geo, mat);
            m.position.set(...n.pos);
            m.userData.nodeId = n.id;
            g.add(m);
            interactiveMeshes.push(m);
            meshes.push(m);

            if (idx > 0) {
              const lineGeo = new THREE.BufferGeometry().setFromPoints([
                new THREE.Vector3(0, 0, 0),
                new THREE.Vector3(...n.pos),
              ]);
              const lineMat = new THREE.LineBasicMaterial({ color: 0x5b4632, transparent: true, opacity: 0.65 });
              g.add(new THREE.Line(lineGeo, lineMat));
            }
          });

          return {
            onUpdate: (elapsed, selId, hovId) => {
              g.rotation.y = elapsed * 0.12;
              meshes.forEach((m) => {
                const isSel = m.userData.nodeId === selId || m.userData.nodeId === hovId;
                const sc = isSel ? 1.35 : 1.0;
                m.scale.lerp(new THREE.Vector3(sc, sc, sc), 0.14);
                m.rotation.x += 0.012;
              });
            },
          };
        }}
      />

      <div className="luxury-panel rounded-lg p-3.5 text-xs">
        <span className="font-mono text-[#B99552] font-semibold">{active.label}: </span>
        <span className="text-[#171717]">{active.detail}</span>
      </div>
    </div>
  );
}
