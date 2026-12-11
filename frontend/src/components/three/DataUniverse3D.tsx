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
        title="3D DATA UNIVERSE // OFFICIAL RT-02 SCHEMA NETWORK"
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
            const geo = idx === 0 ? new THREE.IcosahedronGeometry(0.42, 0) : new THREE.BoxGeometry(0.4, 0.4, 0.4);
            const mat =
              idx === 0
                ? new THREE.MeshBasicMaterial({ color: ent.color, wireframe: true })
                : new THREE.MeshStandardMaterial({ color: ent.color, roughness: 0.35, metalness: 0.4 });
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
              g.add(new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0xb99552, transparent: true, opacity: 0.65 })));
            }
          });

          return {
            onUpdate: (elapsed, selId, hovId) => {
              g.rotation.y = Math.sin(elapsed * 0.22) * 0.26;
              meshes.forEach((m) => {
                const isSel = m.userData.nodeId === selId || m.userData.nodeId === hovId;
                const sc = isSel ? 1.38 : 1.0;
                m.scale.lerp(new THREE.Vector3(sc, sc, sc), 0.14);
                m.rotation.y += 0.014;
              });
            },
          };
        }}
      />

      {active && (
        <div className="luxury-panel rounded-lg p-3.5 text-xs grid sm:grid-cols-3 gap-2">
          <div>
            <span className="font-mono text-[10px] uppercase text-[#69716D]">Entity</span>
            <div className="font-mono font-bold" style={{ color: active.hex }}>{active.label}</div>
          </div>
          <div>
            <span className="font-mono text-[10px] uppercase text-[#69716D]">Records &amp; Window</span>
            <div className="font-mono text-[#171717]">{active.rows} · {active.period}</div>
          </div>
          <div>
            <span className="font-mono text-[10px] uppercase text-[#69716D]">Schema / Role</span>
            <div className="text-[#252725]">{active.schema}</div>
          </div>
        </div>
      )}
    </div>
  );
}
