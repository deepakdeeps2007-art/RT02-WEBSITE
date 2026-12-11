"use client";

import { useState } from "react";
import * as THREE from "three";
import { CyberSceneCanvas } from "./CyberSceneCanvas";

export interface FairnessStationData {
  id: string;
  title: string;
  groupA: string;
  rateA: number; // 0..1
  countA: string;
  groupB: string;
  rateB: number; // 0..1
  countB: string;
  disparityRatio: number;
  score: number;
}

export function FairnessLab3D({ stations }: { stations: FairnessStationData[] }) {
  const [selected, setSelected] = useState<string>(stations[0]?.id || "TENURE");
  const active = stations.find((s) => s.id === selected) || stations[0];

  return (
    <div className="space-y-3">
      <CyberSceneCanvas
        title="3D RESPONSIBLE AI BALANCE LABORATORY // GROUP PARITY STATIONS"
        subtitle="Three independent comparison stations scaled to actual measured flag rates (never artificially equalised)"
        heightClass="h-[290px] sm:h-[330px]"
        selectedId={active?.id || null}
        onSelect={setSelected}
        sceneKey={stations.map((s) => `${s.id}:${s.rateA.toFixed(3)}:${s.rateB.toFixed(3)}`).join("|")}
        controls={stations.map((s) => ({ id: s.id, label: s.title }))}
        buildScene={({ root, interactiveMeshes }) => {
          const g = new THREE.Group();
          root.add(g);

          const base = new THREE.GridHelper(6.6, 12, 0xd9b061, 0xd8dfd9);
          base.position.y = -1.25;
          g.add(base);

          const maxRate = Math.max(...stations.flatMap((s) => [s.rateA, s.rateB]), 0.05);
          const stationGroups: THREE.Group[] = [];

          stations.forEach((st, idx) => {
            const sg = new THREE.Group();
            const xCenter = -2.1 + idx * 2.1;
            sg.position.set(xCenter, 0, 0);

            const hA = 0.4 + (st.rateA / maxRate) * 1.9;
            const hB = 0.4 + (st.rateB / maxRate) * 1.9;

            const barA = new THREE.Mesh(
              new THREE.BoxGeometry(0.5, hA, 0.5),
              new THREE.MeshStandardMaterial({ color: 0xd9b061, roughness: 0.35, metalness: 0.4 })
            );
            barA.position.set(-0.32, -1.25 + hA / 2, 0);
            barA.userData.nodeId = st.id;
            sg.add(barA);
            interactiveMeshes.push(barA);

            const barB = new THREE.Mesh(
              new THREE.BoxGeometry(0.5, hB, 0.5),
              new THREE.MeshStandardMaterial({ color: 0x252725, roughness: 0.45, metalness: 0.3 })
            );
            barB.position.set(0.32, -1.25 + hB / 2, 0);
            barB.userData.nodeId = st.id;
            sg.add(barB);
            interactiveMeshes.push(barB);

            // Balance beam connecting the two pedestals
            const beamGeo = new THREE.BoxGeometry(1.25, 0.06, 0.14);
            const beamMat = new THREE.MeshStandardMaterial({ color: 0x278768, roughness: 0.35, metalness: 0.3 });
            const beam = new THREE.Mesh(beamGeo, beamMat);
            beam.position.set(0, -1.25 + Math.max(hA, hB) + 0.22, 0);
            beam.rotation.z = Math.max(-0.35, Math.min(0.35, (hB - hA) * 0.35));
            beam.userData.nodeId = st.id;
            sg.add(beam);
            interactiveMeshes.push(beam);

            g.add(sg);
            stationGroups.push(sg);
          });

          return {
            onUpdate: (elapsed, selId, hovId) => {
              g.rotation.y = Math.sin(elapsed * 0.22) * 0.16;
              stationGroups.forEach((sg, idx) => {
                const st = stations[idx];
                const isSel = st?.id === selId || st?.id === hovId;
                const sc = isSel ? 1.12 : 0.96;
                sg.scale.lerp(new THREE.Vector3(sc, sc, sc), 0.14);
              });
            },
          };
        }}
      />

      {active && (
        <div className="luxury-panel rounded-lg p-4 grid sm:grid-cols-3 gap-3 text-xs">
          <div>
            <div className="font-mono text-[10px] uppercase text-[#B99552] font-semibold">{active.groupA}</div>
            <div className="font-mono text-base font-bold text-[#171717] mt-0.5">
              {(active.rateA * 100).toFixed(2)}% flag rate
            </div>
            <div className="text-[#69716D]">{active.countA}</div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase text-[#252725] font-semibold">{active.groupB}</div>
            <div className="font-mono text-base font-bold text-[#171717] mt-0.5">
              {(active.rateB * 100).toFixed(2)}% flag rate
            </div>
            <div className="text-[#69716D]">{active.countB}</div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase text-[#278768] font-semibold">Parity Audit</div>
            <div className="font-mono text-base font-bold text-[#278768] mt-0.5">
              Disparity {active.disparityRatio.toFixed(3)}x · Score {active.score.toFixed(4)}
            </div>
            <div className="text-[#69716D]">Real measured validation disparity</div>
          </div>
        </div>
      )}
    </div>
  );
}
