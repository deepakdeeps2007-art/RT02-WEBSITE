"use client";

import { useState } from "react";
import * as THREE from "three";
import { CyberSceneCanvas } from "./CyberSceneCanvas";

interface DecisionCounts {
  total: number;
  autoApprove: number;
  inspect: number;
  escalate: number;
  avgRiskScore: number;
}

export function DecisionMatrix3D({ counts }: { counts: DecisionCounts }) {
  const [selected, setSelected] = useState<string>("AUTO-APPROVE");

  const items = [
    {
      id: "AUTO-APPROVE",
      label: "AUTO-APPROVE",
      value: counts.autoApprove,
      share: counts.total ? (counts.autoApprove / counts.total) * 100 : 0,
      color: 0x278768,
      hex: "#278768",
      note: "Low abusive risk — instant frictionless refund protecting genuine shoppers.",
    },
    {
      id: "INSPECT",
      label: "INSPECT",
      value: counts.inspect,
      share: counts.total ? (counts.inspect / counts.total) * 100 : 0,
      color: 0xc18a35,
      hex: "#C18A35",
      note: "Mixed or ambiguous signals — routed for lightweight human verification.",
    },
    {
      id: "ESCALATE",
      label: "ESCALATE",
      value: counts.escalate,
      share: counts.total ? (counts.escalate / counts.total) * 100 : 0,
      color: 0xc34d4d,
      hex: "#C34D4D",
      note: "High calibrated P(abusive) — specialist review under 10:1 wrong-block safeguard.",
    },
    {
      id: "RISK_INDEX",
      label: "HIGH-RISK SHARE",
      value: Math.round(counts.avgRiskScore),
      share: counts.avgRiskScore,
      color: 0xd9b061,
      hex: "#B99552",
      note: `High-risk share (${counts.avgRiskScore.toFixed(1)}%) across ${counts.total} filtered requests.`,
    },
  ];

  const active = items.find((i) => i.id === selected) || items[0];

  return (
    <div className="space-y-3">
      <CyberSceneCanvas
        title="3D ARCHITECTURAL DECISION MATRIX // LIVE ROUTING VOLUME"
        subtitle="Columns scale dynamically to live database counts · Click a column to inspect operational routing"
        heightClass="h-[280px] sm:h-[320px]"
        selectedId={selected}
        onSelect={setSelected}
        sceneKey={`${counts.autoApprove}-${counts.inspect}-${counts.escalate}-${Math.round(counts.avgRiskScore)}`}
        controls={items.map((i) => ({ id: i.id, label: `${i.label} (${i.value})` }))}
        fallbackVisual={
          <div className="grid grid-cols-4 gap-3 w-full max-w-lg text-center">
            {items.map((i) => (
              <div key={i.id} className="p-3 rounded bg-[#FFFFFF] border border-[#E5D1A8]">
                <div className="font-mono text-[10px]" style={{ color: i.hex }}>{i.label}</div>
                <div className="font-mono text-lg font-bold text-[#171717] mt-1">{i.value}</div>
              </div>
            ))}
          </div>
        }
        buildScene={({ root, interactiveMeshes }) => {
          const group = new THREE.Group();
          root.add(group);

          const grid = new THREE.GridHelper(6, 12, 0xd9b061, 0xe7e2d8);
          grid.position.y = -1.25;
          group.add(grid);

          const maxVal = Math.max(counts.autoApprove, counts.inspect, counts.escalate, 1);
          const bars: THREE.Mesh[] = [];

          items.forEach((item, idx) => {
            const norm =
              item.id === "RISK_INDEX"
                ? Math.max(0.2, counts.avgRiskScore / 100)
                : Math.max(0.18, item.value / maxVal);
            const h = 0.55 + norm * 2.15;
            const geo = new THREE.BoxGeometry(0.78, h, 0.78);
            const mat = new THREE.MeshStandardMaterial({
              color: item.color,
              roughness: 0.35,
              metalness: 0.25,
              transparent: true,
              opacity: 0.88,
            });
            const mesh = new THREE.Mesh(geo, mat);
            mesh.position.set(-2.1 + idx * 1.4, -1.25 + h / 2, 0);
            mesh.userData.nodeId = item.id;
            group.add(mesh);
            interactiveMeshes.push(mesh);
            bars.push(mesh);

            const wireGeo = new THREE.EdgesGeometry(geo);
            const wireMat = new THREE.LineBasicMaterial({ color: 0x5b4632, transparent: true, opacity: 0.45 });
            mesh.add(new THREE.LineSegments(wireGeo, wireMat));
          });

          return {
            onUpdate: (elapsed, selId, hovId) => {
              group.rotation.y = Math.sin(elapsed * 0.3) * 0.2;
              bars.forEach((b, idx) => {
                const isSel = b.userData.nodeId === selId || b.userData.nodeId === hovId;
                const targetScale = isSel ? 1.12 : 1.0;
                b.scale.x += (targetScale - b.scale.x) * 0.14;
                b.scale.z += (targetScale - b.scale.z) * 0.14;
                b.position.y += Math.sin(elapsed * 2 + idx) * 0.0005;
              });
            },
          };
        }}
      />

      <div className="luxury-panel rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: active.hex }} />
          <span className="font-mono font-semibold" style={{ color: active.hex }}>
            {active.label}
          </span>
          <span className="text-[#171717]">{active.note}</span>
        </div>
        <span className="font-mono font-semibold text-[#171717]">
          {active.id === "RISK_INDEX" ? `${active.value}%` : `${active.value} (${active.share.toFixed(1)}%)`}
        </span>
      </div>
    </div>
  );
}
