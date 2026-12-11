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
        subtitle="Floating holographic ranking platforms for products with highest genuine fit-return burden"
        heightClass="h-[270px] sm:h-[310px]"
        selectedId={active?.product_id || null}
        onSelect={setSelected}
        sceneKey={products.map((p) => p.product_id).join(",")}
        controls={products.map((p) => ({ id: p.product_id, label: `#${p.rank} ${p.product_id}` }))}
        buildScene={({ root, interactiveMeshes }) => {
          const g = new THREE.Group();
          root.add(g);

          const platColors = [0xff2bd6, 0xb026ff, 0x673bff, 0x2675ff, 0xff9f43];
          const holos: THREE.Mesh[] = [];

          products.slice(0, 5).forEach((prod, idx) => {
            const x = -2.4 + idx * 1.2;
            const y = 0.7 - idx * 0.28;

            // Neon ranking platform disc
            const discGeo = new THREE.CylinderGeometry(0.45, 0.5, 0.1, 24);
            const discMat = new THREE.MeshBasicMaterial({
              color: platColors[idx % platColors.length],
              transparent: true,
              opacity: 0.8,
            });
            const disc = new THREE.Mesh(discGeo, discMat);
            disc.position.set(x, -1.0 + y * 0.4, 0);
            disc.userData.nodeId = prod.product_id;
            g.add(disc);
            interactiveMeshes.push(disc);

            // Abstract holographic garment wireframe above platform
            const holoGeo = new THREE.OctahedronGeometry(0.36 - idx * 0.03, 0);
            const holoMat = new THREE.MeshBasicMaterial({
              color: 0xede7ff,
              wireframe: true,
              transparent: true,
              opacity: 0.9,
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
              g.rotation.y = Math.sin(elapsed * 0.28) * 0.22;
              holos.forEach((h, idx) => {
                const isSel = h.userData.nodeId === selId || h.userData.nodeId === hovId;
                const sc = isSel ? 1.38 : 1.0;
                h.scale.lerp(new THREE.Vector3(sc, sc, sc), 0.14);
                h.rotation.y = elapsed * 0.6 + idx;
              });
            },
          };
        }}
      />

      {active && (
        <div className="neural-panel rounded-lg p-3.5 text-xs flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="font-mono px-2 py-0.5 rounded bg-[#FF2BD6]/20 border border-[#FF2BD6]/50 text-[#FF2BD6] font-bold">
              RANK #{active.rank}
            </span>
            <span className="font-mono font-bold text-[#F8F5FF]">{active.product_id}</span>
            {active.category && <span className="text-[#B7A9C8]">({active.category})</span>}
          </div>
          <span className="font-mono text-[#EDE7FF]">
            {active.fit_count !== undefined
              ? `${active.fit_count} genuine fit returns`
              : active.note || "Official R2_size_chart_top5.csv target"}
          </span>
        </div>
      )}
    </div>
  );
}
