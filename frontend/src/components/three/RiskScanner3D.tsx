"use client";

import { useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { CyberSceneCanvas } from "./CyberSceneCanvas";
import { DecisionBadge } from "../DecisionBadge";

export interface ScannableReturnRow {
  request_code: string;
  order_value: number;
  category: string;
  risk_score: number;
  confidence_score: number;
  decision: string;
  reason_text: string;
}

export function RiskScanner3D({ item }: { item: ScannableReturnRow | null }) {
  const [selectedNode, setSelectedNode] = useState<string>("CORE_PRISM");

  const nodes = item
    ? [
        { id: "CORE_PRISM", label: "Request Core", value: `${item.request_code} · ${item.decision}` },
        { id: "ORDER_VALUE", label: "Order Value", value: `₹${item.order_value.toLocaleString()} (${item.category})` },
        { id: "RISK_SIGNAL", label: "Risk Score", value: `${item.risk_score.toFixed(1)} / 100` },
        { id: "CONFIDENCE", label: "Model Confidence", value: `${item.confidence_score.toFixed(1)}%` },
      ]
    : [{ id: "CORE_PRISM", label: "Scanner Idle", value: "Select a return row" }];

  const activeNode = nodes.find((n) => n.id === selectedNode) || nodes[0];
  const decisionColor =
    item?.decision === "ESCALATE" ? 0xff426d : item?.decision === "INSPECT" ? 0xffb547 : 0x32e6a1;

  return (
    <div className="space-y-3">
      <CyberSceneCanvas
        title="3D CYBERPUNK RISK SCANNER // ACTIVE RECORD TELEMETRY"
        subtitle="Select any row in the table below to lock the 3D scanner onto that return request"
        heightClass="h-[260px] sm:h-[290px]"
        selectedId={selectedNode}
        onSelect={setSelectedNode}
        sceneKey={item ? `${item.request_code}-${item.decision}` : "empty"}
        controls={nodes.map((n) => ({ id: n.id, label: n.label }))}
        buildScene={({ root, interactiveMeshes }) => {
          const scanner = new THREE.Group();
          root.add(scanner);

          // Central return prism
          const prismGeo = new THREE.OctahedronGeometry(0.95, 0);
          const prismMat = new THREE.MeshBasicMaterial({
            color: decisionColor,
            wireframe: true,
            transparent: true,
            opacity: 0.85,
          });
          const prism = new THREE.Mesh(prismGeo, prismMat);
          prism.userData.nodeId = "CORE_PRISM";
          scanner.add(prism);
          interactiveMeshes.push(prism);

          // Rotating scanner rings
          const r1Geo = new THREE.TorusGeometry(1.75, 0.015, 8, 72);
          const r1Mat = new THREE.MeshBasicMaterial({ color: 0xff2bd6, transparent: true, opacity: 0.6 });
          const r1 = new THREE.Mesh(r1Geo, r1Mat);
          r1.rotation.x = Math.PI / 2.2;
          scanner.add(r1);

          const r2Geo = new THREE.TorusGeometry(2.05, 0.012, 8, 72);
          const r2Mat = new THREE.MeshBasicMaterial({ color: 0x2675ff, transparent: true, opacity: 0.45 });
          const r2 = new THREE.Mesh(r2Geo, r2Mat);
          r2.rotation.y = Math.PI / 3;
          scanner.add(r2);

          // Orbiting evidence satellites
          const satCoords: [number, number, number][] = [
            [-1.9, 0.65, 0.4],
            [1.9, 0.5, -0.4],
            [0.2, -1.25, 0.9],
          ];
          const satColors = [0x2675ff, 0xff2bd6, 0xb026ff];
          const sats: THREE.Mesh[] = [];

          nodes.slice(1).forEach((n, i) => {
            const sg = new THREE.BoxGeometry(0.32, 0.32, 0.32);
            const sm = new THREE.MeshBasicMaterial({ color: satColors[i % satColors.length] });
            const sat = new THREE.Mesh(sg, sm);
            sat.position.set(...satCoords[i]);
            sat.userData.nodeId = n.id;
            scanner.add(sat);
            interactiveMeshes.push(sat);
            sats.push(sat);
          });

          return {
            onUpdate: (elapsed, selId, hovId) => {
              prism.rotation.y = elapsed * 0.55;
              r1.rotation.z = elapsed * 0.4;
              r2.rotation.x = -elapsed * 0.3;
              sats.forEach((s) => {
                const active = s.userData.nodeId === selId || s.userData.nodeId === hovId;
                const sc = active ? 1.4 : 1.0;
                s.scale.lerp(new THREE.Vector3(sc, sc, sc), 0.15);
                s.rotation.y += 0.025;
              });
            },
          };
        }}
      />

      {item && (
        <div className="neural-panel rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono font-bold text-[#FF2BD6]">{item.request_code}</span>
            <DecisionBadge decision={item.decision} />
            <span className="text-[#B7A9C8]">
              <strong className="text-[#F8F5FF]">{activeNode.label}:</strong> {activeNode.value}
            </span>
          </div>
          <Link
            href={`/returns/${item.request_code}`}
            className="font-mono text-[11px] px-3 py-1 rounded bg-[#FF2BD6]/15 border border-[#FF2BD6]/45 text-[#F8F5FF] hover:bg-[#FF2BD6]/25"
          >
            Open Full Investigation →
          </Link>
        </div>
      )}
    </div>
  );
}
