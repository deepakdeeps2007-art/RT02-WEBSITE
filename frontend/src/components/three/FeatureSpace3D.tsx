"use client";

import { useState } from "react";
import * as THREE from "three";
import { CyberSceneCanvas } from "./CyberSceneCanvas";

interface FeaturePoint {
  id: string;
  label: string;
  orderValue: number;
  returnRate: number;
  riskPct: number;
  decision: string;
  explanation: string;
}

export function FeatureSpace3D({
  currentPoint,
  scenarios,
}: {
  currentPoint: FeaturePoint | null;
  scenarios: FeaturePoint[];
}) {
  const allPoints = currentPoint ? [currentPoint, ...scenarios] : scenarios;
  const [selected, setSelected] = useState<string>(allPoints[0]?.id || "LIVE_INPUT");
  const active = allPoints.find((p) => p.id === selected) || allPoints[0];

  return (
    <div className="space-y-3">
      <CyberSceneCanvas
        title="3D FEATURE-SPACE MANIFOLD // VALUE × RETURN-RATE × P(ABUSIVE)"
        subtitle="Plots live inference alongside benchmark scenarios in 3D feature space · Click any node to inspect"
        heightClass="h-[260px] sm:h-[300px]"
        selectedId={active?.id || null}
        onSelect={setSelected}
        sceneKey={`${allPoints.length}-${currentPoint?.riskPct ?? "none"}`}
        controls={allPoints.slice(0, 5).map((p) => ({ id: p.id, label: p.label }))}
        buildScene={({ root, interactiveMeshes }) => {
          const g = new THREE.Group();
          root.add(g);

          const axes = new THREE.GridHelper(5, 10, 0xd9b061, 0xe7e2d8);
          axes.position.y = -1.2;
          g.add(axes);

          const meshes: THREE.Mesh[] = [];
          allPoints.forEach((pt) => {
            const x = Math.max(-2.1, Math.min(2.1, (pt.orderValue / 4500) * 4.0 - 2.0));
            const y = -1.1 + Math.max(0.15, Math.min(2.2, (pt.riskPct / 100) * 2.2));
            const z = Math.max(-1.8, Math.min(1.8, pt.returnRate * 3.6 - 1.5));

            const color =
              pt.decision === "ESCALATE"
                ? 0xc34d4d
                : pt.decision === "INSPECT"
                  ? 0xc18a35
                  : pt.id === "LIVE_INPUT"
                    ? 0xd9b061
                    : 0x278768;

            const geo = pt.id === "LIVE_INPUT" ? new THREE.OctahedronGeometry(0.26, 0) : new THREE.SphereGeometry(0.19, 16, 16);
            const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.35 });
            const mesh = new THREE.Mesh(geo, mat);
            mesh.position.set(x, y, z);
            mesh.userData.nodeId = pt.id;
            g.add(mesh);
            interactiveMeshes.push(mesh);
            meshes.push(mesh);

            const stemGeo = new THREE.BufferGeometry().setFromPoints([
              new THREE.Vector3(x, -1.2, z),
              new THREE.Vector3(x, y, z),
            ]);
            const stemMat = new THREE.LineBasicMaterial({ color: 0x69716d, transparent: true, opacity: 0.55 });
            g.add(new THREE.Line(stemGeo, stemMat));
          });

          return {
            onUpdate: (elapsed, selId, hovId) => {
              g.rotation.y = Math.sin(elapsed * 0.24) * 0.26;
              meshes.forEach((m) => {
                const isSel = m.userData.nodeId === selId || m.userData.nodeId === hovId;
                const sc = isSel ? 1.45 : 1.0;
                m.scale.lerp(new THREE.Vector3(sc, sc, sc), 0.15);
              });
            },
          };
        }}
      />

      {active && (
        <div className="luxury-panel rounded-lg p-3.5 text-xs flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono text-[#B99552] font-semibold">{active.label}</span>
            <span className="mx-2 text-[#69716D]">·</span>
            <span className="text-[#171717]">{active.explanation}</span>
          </div>
          <span className="font-mono font-semibold text-[#171717]">
            ₹{active.orderValue.toLocaleString()} · {(active.returnRate * 100).toFixed(0)}% rate ·{" "}
            {active.riskPct.toFixed(1)}% risk
          </span>
        </div>
      )}
    </div>
  );
}
