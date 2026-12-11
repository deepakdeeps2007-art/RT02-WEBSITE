"use client";

import { useState } from "react";
import * as THREE from "three";
import { CyberSceneCanvas } from "./CyberSceneCanvas";

const REACTOR_SUBSYSTEMS = [
  {
    id: "BRAIN_CORE",
    label: "Neural Core",
    metric: "43,068 Train Rows",
    desc: "Hybrid structured + multilingual TF-IDF intelligence engine trained on chronological Saffron Retail Group returns.",
  },
  {
    id: "NLP_CHAMBER",
    label: "Multilingual NLP",
    metric: "EN + Hinglish + HI",
    desc: "Processes messy spelling, SMS abbreviations, and transliterated Hindi grievances without penalising customer language.",
  },
  {
    id: "CALIBRATOR",
    label: "Platt Calibrator",
    metric: "ECE 0.0170 · Brier 0.0439",
    desc: "Outputs calibrated P(abusive) probability estimates validated on 14,062 chronological out-of-time requests.",
  },
  {
    id: "COST_GATE",
    label: "10:1 Cost Gate",
    metric: "3-Way Routing",
    desc: "Enforces asymmetric cost protection: wrongly escalating a genuine customer costs 10x a missed abusive return.",
  },
];

export function NeuralReactor3D() {
  const [selected, setSelected] = useState<string>("BRAIN_CORE");
  const active = REACTOR_SUBSYSTEMS.find((s) => s.id === selected) || REACTOR_SUBSYSTEMS[0];

  return (
    <div className="space-y-3">
      <CyberSceneCanvas
        title="ARCHITECTURAL INTELLIGENCE CORE // INTERACTIVE 3D"
        subtitle="Drag to rotate · Scroll/buttons to zoom · Click nodes to inspect subsystems"
        heightClass="h-[340px] sm:h-[400px]"
        selectedId={selected}
        onSelect={setSelected}
        controls={REACTOR_SUBSYSTEMS.map((s) => ({ id: s.id, label: s.label }))}
        fallbackVisual={
          <svg viewBox="0 0 260 260" className="w-60 h-60" aria-label="Luxury Neural Intelligence Core">
            <circle cx="130" cy="130" r="102" fill="none" stroke="#D9B061" strokeOpacity="0.6" strokeWidth="1.4" strokeDasharray="8 5" />
            <circle cx="130" cy="130" r="76" fill="none" stroke="#252725" strokeOpacity="0.45" strokeWidth="1.2" />
            <polygon points="130,44 205,88 205,172 130,216 55,172 55,88" fill="#FFFFFF" fillOpacity="0.85" stroke="#D9B061" strokeWidth="1.6" />
            <circle cx="130" cy="130" r="24" fill="#171717" stroke="#D9B061" strokeWidth="1.5" />
          </svg>
        }
        buildScene={({ root, isMobile, interactiveMeshes }) => {
          const chamber = new THREE.Group();
          root.add(chamber);

          // Precision champagne-gold wireframe sphere
          const brainOuterGeo = new THREE.IcosahedronGeometry(1.32, isMobile ? 1 : 2);
          const brainOuterMat = new THREE.MeshBasicMaterial({
            color: 0xd9b061,
            wireframe: true,
            transparent: true,
            opacity: 0.65,
          });
          const brainOuter = new THREE.Mesh(brainOuterGeo, brainOuterMat);
          chamber.add(brainOuter);

          // Espresso central structure
          const brainInnerGeo = new THREE.OctahedronGeometry(0.72, 1);
          const brainInnerMat = new THREE.MeshStandardMaterial({
            color: 0x3a3028,
            roughness: 0.4,
            metalness: 0.35,
            wireframe: true,
          });
          const brainInner = new THREE.Mesh(brainInnerGeo, brainInnerMat);
          chamber.add(brainInner);

          // Muted sage secondary details on sphere vertices
          const ptsGeo = new THREE.BufferGeometry();
          ptsGeo.setAttribute("position", brainOuterGeo.attributes.position.clone());
          const ptsMat = new THREE.PointsMaterial({
            color: 0x87968a,
            size: isMobile ? 0.08 : 0.065,
            transparent: true,
            opacity: 0.9,
          });
          chamber.add(new THREE.Points(ptsGeo, ptsMat));

          // 3 Metallic orbital rings (Antique Brass, Deep Charcoal, Champagne Gold)
          const ringSpecs = [
            { r: 1.88, color: 0xb88a44, rx: 1.15, ry: 0.25, opacity: 0.88 },
            { r: 2.15, color: 0x202724, rx: -0.78, ry: 0.72, opacity: 0.45 },
            { r: 2.4, color: 0xd9b061, rx: 0.42, ry: -1.05, opacity: 0.78 },
          ];
          const rings: THREE.Mesh[] = [];
          ringSpecs.forEach((s) => {
            const rg = new THREE.TorusGeometry(s.r, 0.014, 8, 96);
            const rm = new THREE.MeshBasicMaterial({
              color: s.color,
              transparent: true,
              opacity: s.opacity,
            });
            const ring = new THREE.Mesh(rg, rm);
            ring.rotation.set(s.rx, s.ry, 0);
            chamber.add(ring);
            rings.push(ring);
          });

          // Subtle horizontal calibration ring
          const scanGeo = new THREE.RingGeometry(1.55, 1.6, 64);
          const scanMat = new THREE.MeshBasicMaterial({
            color: 0xd9b061,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.35,
          });
          const scanRing = new THREE.Mesh(scanGeo, scanMat);
          scanRing.rotation.x = Math.PI / 2;
          chamber.add(scanRing);

          // 4 Interactive Subsystem Nodes
          const nodePositions: [number, number, number][] = [
            [0, 0, 0],
            [2.0, 0.7, 0.5],
            [-2.0, 0.5, 0.6],
            [0.3, -1.75, 0.8],
          ];
          const nodeColors = [0x202724, 0xd9b061, 0xb88a44, 0x87968a];
          const nodeMeshes: THREE.Mesh[] = [];

          REACTOR_SUBSYSTEMS.forEach((sub, idx) => {
            const g = idx === 0 ? new THREE.SphereGeometry(0.28, 20, 20) : new THREE.OctahedronGeometry(0.21, 0);
            const m = new THREE.MeshStandardMaterial({
              color: nodeColors[idx],
              roughness: 0.35,
              metalness: 0.5,
            });
            const mesh = new THREE.Mesh(g, m);
            mesh.position.set(...nodePositions[idx]);
            mesh.userData.nodeId = sub.id;
            chamber.add(mesh);
            interactiveMeshes.push(mesh);
            nodeMeshes.push(mesh);
          });

          // Delicate floating gold particles
          const pCount = isMobile ? 70 : 150;
          const pArr = new Float32Array(pCount * 3);
          for (let i = 0; i < pCount; i++) {
            const r = 1.7 + Math.random() * 1.85;
            const t = Math.random() * Math.PI * 2;
            const p = Math.acos(2 * Math.random() - 1);
            pArr[i * 3] = r * Math.sin(p) * Math.cos(t);
            pArr[i * 3 + 1] = r * Math.sin(p) * Math.sin(t);
            pArr[i * 3 + 2] = r * Math.cos(p);
          }
          const pGeo = new THREE.BufferGeometry();
          pGeo.setAttribute("position", new THREE.BufferAttribute(pArr, 3));
          const pMat = new THREE.PointsMaterial({
            color: 0xd9b061,
            size: 0.045,
            transparent: true,
            opacity: 0.75,
          });
          const particles = new THREE.Points(pGeo, pMat);
          chamber.add(particles);

          return {
            onUpdate: (elapsed, selId, hovId) => {
              chamber.rotation.y = elapsed * 0.14;
              brainInner.rotation.y = -elapsed * 0.25;
              const pulse = 1 + Math.sin(elapsed * 2.0) * 0.03;
              brainInner.scale.set(pulse, pulse, pulse);
              scanRing.position.y = Math.sin(elapsed * 1.2) * 1.15;
              rings[0].rotation.z += 0.003;
              rings[1].rotation.z -= 0.002;
              rings[2].rotation.x += 0.002;
              particles.rotation.y = -elapsed * 0.06;

              nodeMeshes.forEach((m) => {
                const isActive = m.userData.nodeId === selId || m.userData.nodeId === hovId;
                const s = isActive ? 1.35 : 1.0;
                m.scale.lerp(new THREE.Vector3(s, s, s), 0.15);
                m.rotation.y += 0.015;
              });
            },
          };
        }}
      />

      <div className="luxury-panel rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div>
          <span className="font-mono text-[#5B4632] font-semibold">{active.label}</span>
          <span className="mx-2 text-[#69716D]">·</span>
          <span className="text-[#171717]">{active.desc}</span>
        </div>
        <span className="font-mono text-[11px] px-2.5 py-0.5 rounded bg-[#F8F8F4] border border-[#F4D9A0] text-[#5B4632]">
          {active.metric}
        </span>
      </div>
    </div>
  );
}
