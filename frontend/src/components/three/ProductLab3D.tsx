"use client";

import { useState } from "react";
import * as THREE from "three";
import { CyberSceneCanvas } from "./CyberSceneCanvas";

export interface TopProductRank {
  rank: number;
  product_id: string;
  category?: string;
  fit_count?: number;
  note?: string;
}

export function ProductLab3D({ products }: { products: TopProductRank[] }) {
  const [selected, setSelected] = useState<string>(products[0]?.product_id || "RANK_1");
  const active = products.find((p) => p.product_id === selected) || products[0];

  return (
    <div className="space-y-3">
      <CyberSceneCanvas
        title="3D PRODUCT INTELLIGENCE LAB // OFFICIAL TOP-5 SIZE-CHART TARGETS"
        subtitle="Architectural ranking platforms for products with highest genuine fit-return burden"
        heightClass="h-[270px] sm:h-[310px]"
        selectedId={active?.product_id || null}
        onSelect={setSelected}
        sceneKey={products.map((p) => p.product_id).join(",")}
        controls={products.map((p) => ({ id: p.product_id, label: `#${p.rank} ${p.product_id}` }))}
        buildScene={({ root, interactiveMeshes }) => {
          const g = new THREE.Group();
          root.add(g);

          const platColors = [0xd9b061, 0xb88a44, 0x202724, 0x3a3028, 0x87968a];
          const holos: THREE.Mesh[] = [];

          products.slice(0, 5).forEach((prod, idx) => {
            const x = -2.4 + idx * 1.2;
            const y = 0.7 - idx * 0.28;

            const discGeo = new THREE.CylinderGeometry(0.45, 0.5, 0.1, 24);
            const discMat = new THREE.MeshStandardMaterial({
              color: platColors[idx % platColors.length],
              roughness: 0.35,
              metalness: 0.5,
            });
            const disc = new THREE.Mesh(discGeo, discMat);
            disc.position.set(x, -1.0 + y * 0.4, 0);
            disc.userData.nodeId = prod.product_id;
            g.add(disc);
            interactiveMeshes.push(disc);

            const holoGeo = new THREE.OctahedronGeometry(0.35 - idx * 0.03, 0);
            const holoMat = new THREE.MeshBasicMaterial({
              color: 0x171717,
              wireframe: true,
              transparent: true,
              opacity: 0.75,
            });
            const holo = new THREE.Mesh(holoGeo, holoMat);
            holo.position.set(x, -0.35 + y * 0.4, 0);
            holo.userData.nodeId = prod.product_id;
            g.add(holo);
            interactiveMeshes.push(holo);
            holos.push(holo);
          });

          return {
            onUpdate: (elapsed, selId, hovId) => {
              g.rotation.y = Math.sin(elapsed * 0.24) * 0.2;
              holos.forEach((h, idx) => {
                const isSel = h.userData.nodeId === selId || h.userData.nodeId === hovId;
                const sc = isSel ? 1.38 : 1.0;
                h.scale.lerp(new THREE.Vector3(sc, sc, sc), 0.14);
                h.rotation.y = elapsed * 0.5 + idx;
              });
            },
          };
        }}
      />

      {active && (
        <div className="luxury-panel rounded-lg p-3.5 text-xs flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="font-mono px-2 py-0.5 rounded bg-[#F8F8F4] border border-[#D9B061] text-[#171717] font-bold">
              RANK #{active.rank}
            </span>
            <span className="font-mono font-bold text-[#171717]">{active.product_id}</span>
            {active.category && <span className="text-[#69716D]">({active.category})</span>}
          </div>
          <span className="font-mono text-[#252725]">
            {active.fit_count !== undefined
              ? `${active.fit_count} genuine fit returns`
              : active.note || "Official R2_size_chart_top5.csv target"}
          </span>
        </div>
      )}
    </div>
  );
}
