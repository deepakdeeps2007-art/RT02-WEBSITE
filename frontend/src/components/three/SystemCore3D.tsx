"use client";

import { useState } from "react";
import * as THREE from "three";
import { CyberSceneCanvas } from "./CyberSceneCanvas";

export interface SystemModuleInfo {
  id: string;
  label: string;
  status: string;
  detail: string;
  color: number;
  hex: string;
}

export function SystemCore3D({ modules }: { modules: SystemModuleInfo[] }) {
  const [selected, setSelected] = useState<string>(modules[0]?.id || "BACKEND");
  const active = modules.find((m) => m.id === selected) || modules[0];

  return (
    <div className="space-y-3">
      <CyberSceneCanvas
        title="3D SYSTEM CONTROL CHAMBER // LIVE ARCHITECTURE HEALTH"
        subtitle="Select any connected module to inspect live backend health, calibration state, and cost policy"
        heightClass="h-[280px] sm:h-[320px]"
        selectedId={active?.id || null}
        onSelect={setSelected}
        sceneKey={modules.map((m) => `${m.id}:${m.status}`).join("|")}
        controls={modules.map((m) => ({ id: m.id, label: m.label }))}
        buildScene={({ root, interactiveMeshes }) => {
          const g = new THREE.Group();
          root.add(g);

          const coreGeo = new THREE.TorusKnotGeometry(0.55, 0.16, 64, 12);
          const coreMat = new THREE.MeshBasicMaterial({
            color: 0xff2bd6,
            wireframe: true,
            transparent: true,
            opacity: 0.5,
          });
          const core = new THREE.Mesh(coreGeo, coreMat);
          g.add(core);

          const meshes: THREE.Mesh[] = [];
          const n = Math.max(modules.length, 1);
          modules.forEach((mod, idx) => {
            const a = (idx / n) * Math.PI * 2;
            const r = 2.05;
            const x = Math.cos(a) * r;
            const z = Math.sin(a) * r;
            const y = Math.cos(a * 2) * 0.4;

            const geo = new THREE.BoxGeometry(0.36, 0.36, 0.36);
            const mat = new THREE.MeshBasicMaterial({ color: mod.color, transparent: true, opacity: 0.9 });
            const m = new THREE.Mesh(geo, mat);
            m.position.set(x, y, z);
            m.userData.nodeId = mod.id;
            g.add(m);
            interactiveMeshes.push(m);
            meshes.push(m);

            const lineGeo = new THREE.BufferGeometry().setFromPoints([
              new THREE.Vector3(0, 0, 0),
              new THREE.Vector3(x, y, z),
            ]);
            g.add(new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: mod.color, transparent: true, opacity: 0.45 })));
          });

          return {
            onUpdate: (elapsed, selId, hovId) => {
              g.rotation.y = elapsed * 0.15;
              core.rotation.x = elapsed * 0.28;
              meshes.forEach((m) => {
                const isSel = m.userData.nodeId === selId || m.userData.nodeId === hovId;
                const sc = isSel ? 1.4 : 1.0;
                m.scale.lerp(new THREE.Vector3(sc, sc, sc), 0.15);
                m.rotation.y += 0.02;
              });
            },
          };
        }}
      />

      {active && (
        <div className="neural-panel rounded-lg p-3.5 text-xs flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono font-semibold" style={{ color: active.hex }}>
              {active.label}
            </span>
            <span className="mx-2 text-[#766B87]">·</span>
            <span className="text-[#F8F5FF]">{active.detail}</span>
          </div>
          <span className="font-mono px-2.5 py-0.5 rounded bg-[#1B122B] border border-[#FF2BD6]/35 text-[#EDE7FF]">
            {active.status}
          </span>
        </div>
      )}
    </div>
  );
}
