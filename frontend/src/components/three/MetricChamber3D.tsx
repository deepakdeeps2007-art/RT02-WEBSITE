"use client";

import { useState } from "react";
import * as THREE from "three";
import { CyberSceneCanvas } from "./CyberSceneCanvas";

export interface EvalStation {
  id: string;
  label: string;
  value: string;
  detail: string;
  color: number;
  hex: string;
}

export function MetricChamber3D({ stations }: { stations: EvalStation[] }) {
  const [selected, setSelected] = useState<string>(stations[0]?.id || "PRIMARY");
  const active = stations.find((s) => s.id === selected) || stations[0];

  return (
    <div className="space-y-3">
      <CyberSceneCanvas
        title="3D MODEL INTELLIGENCE CHAMBER // CHRONOLOGICAL VALIDATION CORE"
        subtitle="Click any orbiting metric station to inspect official evaluate.py metrics vs hidden-test boundary"
        heightClass="h-[280px] sm:h-[320px]"
        selectedId={active?.id || null}
        onSelect={setSelected}
        sceneKey={stations.map((s) => `${s.id}:${s.value}`).join("|")}
        controls={stations.map((s) => ({ id: s.id, label: s.label }))}
        buildScene={({ root, interactiveMeshes }) => {
          const g = new THREE.Group();
          root.add(g);

          // Central holographic model core
          const coreGeo = new THREE.IcosahedronGeometry(0.75, 1);
          const coreMat = new THREE.MeshBasicMaterial({
            color: 0xb026ff,
            wireframe: true,
            transparent: true,
            opacity: 0.75,
          });
          const core = new THREE.Mesh(coreGeo, coreMat);
          g.add(core);

          const meshes: THREE.Mesh[] = [];
          const count = Math.max(stations.length, 1);

          stations.forEach((st, idx) => {
            const angle = (idx / count) * Math.PI * 2;
            const r = 2.05;
            const x = Math.cos(angle) * r;
            const z = Math.sin(angle) * r;
            const y = Math.sin(angle * 2) * 0.45;

            const geo = new THREE.OctahedronGeometry(0.28, 0);
            const mat = new THREE.MeshBasicMaterial({ color: st.color, transparent: true, opacity: 0.92 });
            const m = new THREE.Mesh(geo, mat);
            m.position.set(x, y, z);
            m.userData.nodeId = st.id;
            g.add(m);
            interactiveMeshes.push(m);
            meshes.push(m);

            const lineGeo = new THREE.BufferGeometry().setFromPoints([
              new THREE.Vector3(0, 0, 0),
              new THREE.Vector3(x, y, z),
            ]);
            g.add(new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: st.color, transparent: true, opacity: 0.45 })));
          });

          return {
            onUpdate: (elapsed, selId, hovId) => {
              g.rotation.y = elapsed * 0.16;
              core.rotation.x = elapsed * 0.25;
              meshes.forEach((m) => {
                const isSel = m.userData.nodeId === selId || m.userData.nodeId === hovId;
                const sc = isSel ? 1.45 : 1.0;
                m.scale.lerp(new THREE.Vector3(sc, sc, sc), 0.15);
                m.rotation.y += 0.025;
              });
            },
          };
        }}
      />

      {active && (
        <div className="neural-panel rounded-lg p-3.5 text-xs flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono font-semibold" style={{ color: active.hex }}>
              {active.label}:
            </span>{" "}
            <span className="text-[#F8F5FF]">{active.detail}</span>
          </div>
          <span className="font-mono text-sm font-bold text-[#EDE7FF]">{active.value}</span>
        </div>
      )}
    </div>
  );
}
