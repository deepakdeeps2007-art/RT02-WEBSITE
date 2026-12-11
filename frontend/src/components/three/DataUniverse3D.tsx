"use client";

import { useState } from "react";
import * as THREE from "three";
import { CyberSceneCanvas } from "./CyberSceneCanvas";

export interface DatasetEntity {
  id: string;
  label: string;
  rows: string;
  period: string;
  schema: string;
  color: number;
  hex: string;
  pos: [number, number, number];
}

export function DataUniverse3D({ entities }: { entities: DatasetEntity[] }) {
  const [selected, setSelected] = useState<string>(entities[0]?.id || "TRAIN");
  const active = entities.find((e) => e.id === selected) || entities[0];

  return (
    <div className="space-y-3">
      <CyberSceneCanvas
        title="3D DATA UNIVERSE // OFFICIAL RT-02 SCHEMA CONSTELLATION"
        subtitle="Visualises entity relationships across training, hidden test, products, size charts, and customers"
        heightClass="h-[280px] sm:h-[320px]"
        selectedId={active?.id || null}
        onSelect={setSelected}
        sceneKey={entities.map((e) => e.id).join(",")}
        controls={entities.map((e) => ({ id: e.id, label: e.label }))}
        buildScene={({ root, interactiveMeshes }) => {
          const g = new THREE.Group();
          root.add(g);

          const meshes: THREE.Mesh[] = [];
          entities.forEach((ent, idx) => {
            const geo = idx === 0 ? new THREE.IcosahedronGeometry(0.42, 0) : new THREE.BoxGeometry(0.42, 0.42, 0.42);
            const mat = new THREE.MeshBasicMaterial({
              color: ent.color,
              wireframe: idx === 0,
              transparent: true,
              opacity: 0.9,
            });
            const m = new THREE.Mesh(geo, mat);
            m.position.set(...ent.pos);
            m.userData.nodeId = ent.id;
            g.add(m);
            interactiveMeshes.push(m);
            meshes.push(m);

            if (idx > 0) {
              const lineGeo = new THREE.BufferGeometry().setFromPoints([
                new THREE.Vector3(...entities[0].pos),
                new THREE.Vector3(...ent.pos),
              ]);
              g.add(new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: ent.color, transparent: true, opacity: 0.45 })));
            }
          });

          return {
            onUpdate: (elapsed, selId, hovId) => {
              g.rotation.y = Math.sin(elapsed * 0.25) * 0.3;
              meshes.forEach((m) => {
                const isSel = m.userData.nodeId === selId || m.userData.nodeId === hovId;
                const sc = isSel ? 1.38 : 1.0;
                m.scale.lerp(new THREE.Vector3(sc, sc, sc), 0.14);
                m.rotation.y += 0.015;
              });
            },
          };
        }}
      />

      {active && (
        <div className="neural-panel rounded-lg p-3.5 text-xs grid sm:grid-cols-3 gap-2">
          <div>
            <span className="font-mono text-[10px] uppercase text-[#766B87]">Entity</span>
            <div className="font-mono font-bold" style={{ color: active.hex }}>{active.label}</div>
          </div>
          <div>
            <span className="font-mono text-[10px] uppercase text-[#766B87]">Records &amp; Window</span>
            <div className="font-mono text-[#F8F5FF]">{active.rows} · {active.period}</div>
          </div>
          <div>
            <span className="font-mono text-[10px] uppercase text-[#766B87]">Schema / Role</span>
            <div className="text-[#B7A9C8]">{active.schema}</div>
          </div>
        </div>
      )}
    </div>
  );
}
