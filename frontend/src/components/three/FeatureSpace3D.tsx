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

          const axes = new THREE.GridHelper(5, 10, 0xb026ff, 0x2675ff);
          axes.position.y = -1.2;
          g.add(axes);

          const meshes: THREE.Mesh[] = [];
          allPoints.forEach((pt, idx) => {
            const x = Math.max(-2.1, Math.min(2.1, (pt.orderValue / 4500) * 4.0 - 2.0));
            const y = -1.1 + Math.max(0.15, Math.min(2.2, (pt.riskPct / 100) * 2.2));
            const z = Math.max(-1.8, Math.min(1.8, pt.returnRate * 3.6 - 1.5));

            const color =
              pt.decision === "ESCALATE"
                ? 0xff426d
                : pt.decision === "INSPECT"
                  ? 0xffb547
                  : pt.id === "LIVE_INPUT"
                    ? 0xff2bd6
                    : 0x32e6a1;

            const geo = pt.id === "LIVE_INPUT" ? new THREE.OctahedronGeometry(0.28, 0) : new THREE.SphereGeometry(0.2, 16, 16);
            const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.92 });
            const mesh = new THREE.Mesh(geo, mat);
            mesh.position.set(x, y, z);
            mesh.userData.nodeId = pt.id;
            g.add(mesh);
            interactiveMeshes.push(mesh);
            meshes.push(mesh);

            // Drop stem to grid floor
            const stemGeo = new THREE.BufferGeometry().setFromPoints([
              new THREE.Vector3(x, -1.2, z),
              new THREE.Vector3(x, y, z),
            ]);
            const stemMat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.45 });
            g.add(new THREE.Line(stemGeo, stemMat));
            void idx;
          });

          return {
            onUpdate: (elapsed, selId, hovId) => {
              g.rotation.y = Math.sin(elapsed * 0.28) * 0.3;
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
        <div className="neural-panel rounded-lg p-3.5 text-xs flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono text-[#FF2BD6] font-semibold">{active.label}</span>
            <span className="mx-2 text-[#766B87]">·</span>
            <span className="text-[#F8F5FF]">{active.explanation}</span>
          </div>
          <span className="font-mono text-[#EDE7FF]">
            ₹{active.orderValue.toLocaleString()} · {(active.returnRate * 100).toFixed(0)}% rate ·{" "}
            {active.riskPct.toFixed(1)}% risk
          </span>
        </div>
      )}
    </div>
  );
}
