"use client";

import { useState } from "react";
import * as THREE from "three";
import { CyberSceneCanvas } from "./CyberSceneCanvas";

const REACTOR_SUBSYSTEMS = [
  {
    id: "NEURAL_CORE",
    label: "Neural Core",
    metric: "43,068 Train · 16,932 Test",
    desc: "Central smoked-glass & charcoal intelligence core coordinating hybrid structured and text inference.",
  },
  {
    id: "MULTILINGUAL_NLP",
    label: "Multilingual NLP",
    metric: "EN + Hinglish + Hindi",
    desc: "Word and character TF-IDF with intent normalisation across messy spelling without penalising language.",
  },
  {
    id: "STRUCTURED_DATA",
    label: "Structured Data Processing",
    metric: "Causal At-Request Signals",
    desc: "Processes tenure, prior return rate, order value, discount, COD, and fulfilment context with zero leakage.",
  },
  {
    id: "CALIBRATION",
    label: "Probability Calibration",
    metric: "ECE 0.0170 · Brier 0.0439",
    desc: "Platt scaling converts raw margins into calibrated P(abusive) estimates validated on 14,062 holdout rows.",
  },
  {
    id: "COST_ENGINE",
    label: "Cost-Sensitive Decision Engine",
    metric: "10:1 Wrong-Block Policy",
    desc: "Routes requests to AUTO-APPROVE, INSPECT, or ESCALATE where blocking a genuine customer costs 10x.",
  },
];

function createStrutBetween(p1: THREE.Vector3, p2: THREE.Vector3, radius: number, material: THREE.Material) {
  const dir = new THREE.Vector3().subVectors(p2, p1);
  const len = dir.length();
  const geo = new THREE.CylinderGeometry(radius, radius, len, 8, 1);
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.copy(p1).add(p2).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return mesh;
}

export function NeuralReactor3D() {
  const [selected, setSelected] = useState<string>("NEURAL_CORE");
  const active = REACTOR_SUBSYSTEMS.find((s) => s.id === selected) || REACTOR_SUBSYSTEMS[0];

  return (
    <div className="space-y-3">
      <CyberSceneCanvas
        title="LUXURY MECHANICAL NEURAL REACTOR // INTERACTIVE 3D"
        subtitle="Drag to rotate · Zoom · Click any mechanical subsystem to inspect"
        heightClass="h-[360px] sm:h-[430px]"
        cameraPosition={[1.35, 0.95, 4.75]}
        selectedId={selected}
        onSelect={setSelected}
        controls={REACTOR_SUBSYSTEMS.map((s) => ({ id: s.id, label: s.label }))}
        fallbackVisual={
          <svg viewBox="0 0 260 260" className="w-64 h-64" aria-label="Luxury Mechanical Neural Reactor">
            <circle cx="130" cy="130" r="102" fill="none" stroke="#B88A44" strokeWidth="3.5" strokeOpacity="0.65" />
            <circle cx="130" cy="130" r="82" fill="none" stroke="#D9B061" strokeWidth="2.5" />
            <polygon points="130,52 198,91 198,169 130,208 62,169 62,91" fill="#F8F6F0" stroke="#D9B061" strokeWidth="2" />
            <polygon points="130,82 172,130 130,178 88,130" fill="#202724" stroke="#B88A44" strokeWidth="1.5" />
            <circle cx="130" cy="130" r="14" fill="#D9B061" />
          </svg>
        }
        buildScene={({ root, isMobile, interactiveMeshes }) => {
          const reactor = new THREE.Group();
          root.add(reactor);

          // Shared luxury PBR materials
          const goldMat = new THREE.MeshStandardMaterial({
            color: 0xd9b061,
            metalness: 0.85,
            roughness: 0.24,
          });
          const brassMat = new THREE.MeshStandardMaterial({
            color: 0xb88a44,
            metalness: 0.82,
            roughness: 0.3,
          });
          const charcoalMat = new THREE.MeshStandardMaterial({
            color: 0x202724,
            metalness: 0.55,
            roughness: 0.28,
          });
          const glassMat = new THREE.MeshPhysicalMaterial({
            color: 0xf8f6f0,
            transparent: true,
            opacity: 0.26,
            roughness: 0.12,
            metalness: 0.1,
            clearcoat: 0.9,
          });

          // CENTRAL INTELLIGENCE CORE (Substantial architectural centerpiece)
          const coreGroup = new THREE.Group();
          reactor.add(coreGroup);

          const innerCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.76, 1), charcoalMat);
          innerCore.userData.nodeId = "NEURAL_CORE";
          coreGroup.add(innerCore);
          interactiveMeshes.push(innerCore);

          // Warm internal illumination heart
          const heartMat = new THREE.MeshStandardMaterial({
            color: 0xd9b061,
            emissive: 0xb88a44,
            emissiveIntensity: 0.55,
            metalness: 0.7,
            roughness: 0.2,
          });
          const heart = new THREE.Mesh(new THREE.OctahedronGeometry(0.46, 0), heartMat);
          coreGroup.add(heart);

          // Smoked translucent ivory glass shell
          const glassShell = new THREE.Mesh(new THREE.IcosahedronGeometry(0.98, 1), glassMat);
          coreGroup.add(glassShell);

          // LAYER 1 — SCULPTED NEURAL FRAMEWORK (3D cylindrical gold struts + vertex hubs)
          const latticeGeo = new THREE.IcosahedronGeometry(1.22, 0);
          const posAttr = latticeGeo.attributes.position;
          const uniqueVerts: THREE.Vector3[] = [];
          for (let i = 0; i < posAttr.count; i++) {
            const v = new THREE.Vector3().fromBufferAttribute(posAttr, i);
            if (!uniqueVerts.some((u) => u.distanceTo(v) < 0.01)) {
              uniqueVerts.push(v);
            }
          }
          latticeGeo.dispose();

          uniqueVerts.forEach((v) => {
            const hub = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), brassMat);
            hub.position.copy(v);
            coreGroup.add(hub);
          });

          for (let i = 0; i < uniqueVerts.length; i++) {
            for (let j = i + 1; j < uniqueVerts.length; j++) {
              if (uniqueVerts[i].distanceTo(uniqueVerts[j]) < 1.38) {
                coreGroup.add(createStrutBetween(uniqueVerts[i], uniqueVerts[j], 0.016, goldMat));
              }
            }
          }

          // LAYER 2 — MECHANICAL ORBITAL GIMBAL RINGS (substantial machined rings)
          const ringConfigs = [
            { r: 1.56, tube: 0.042, mat: goldMat, rx: 1.05, ry: 0.35, speed: 0.18 },
            { r: 1.84, tube: 0.036, mat: brassMat, rx: -0.72, ry: 0.85, speed: -0.13 },
            { r: 2.1, tube: 0.028, mat: charcoalMat, rx: 0.38, ry: -1.08, speed: 0.09 },
          ];
          const rings: { group: THREE.Group; speed: number }[] = [];

          ringConfigs.forEach((cfg) => {
            const rg = new THREE.Group();
            rg.rotation.set(cfg.rx, cfg.ry, 0);
            const torus = new THREE.Mesh(
              new THREE.TorusGeometry(cfg.r, cfg.tube, isMobile ? 12 : 18, isMobile ? 64 : 96),
              cfg.mat
            );
            rg.add(torus);

            // Precision mechanical collar blocks on opposite sides of each ring
            [-1, 1].forEach((dir) => {
              const collar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.14), goldMat);
              collar.position.set(dir * cfg.r, 0, 0);
              rg.add(collar);
            });

            reactor.add(rg);
            rings.push({ group: rg, speed: cfg.speed });
          });

          // LAYER 3 — SELECTABLE SUBSYSTEM NODES & CURVED DATA PATHWAYS + LIGHT PULSES
          const subsystemSpecs = [
            { id: "MULTILINGUAL_NLP", pos: new THREE.Vector3(-1.72, 0.82, 0.45), color: 0xd9b061 },
            { id: "STRUCTURED_DATA", pos: new THREE.Vector3(1.75, 0.78, 0.35), color: 0xb88a44 },
            { id: "CALIBRATION", pos: new THREE.Vector3(-1.45, -1.05, 0.65), color: 0x87968a },
            { id: "COST_ENGINE", pos: new THREE.Vector3(1.48, -1.02, 0.6), color: 0x278768 },
          ];

          const nodeMeshes: { mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial; id: string }[] = [
            { mesh: innerCore, mat: charcoalMat, id: "NEURAL_CORE" },
          ];
          const pulseBeads: { bead: THREE.Mesh; curve: THREE.QuadraticBezierCurve3; offset: number }[] = [];

          subsystemSpecs.forEach((spec, idx) => {
            const nMat = new THREE.MeshStandardMaterial({
              color: spec.color,
              metalness: 0.72,
              roughness: 0.22,
              emissive: spec.color,
              emissiveIntensity: 0.18,
            });
            const nMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 1), nMat);
            nMesh.position.copy(spec.pos);
            nMesh.userData.nodeId = spec.id;
            reactor.add(nMesh);
            interactiveMeshes.push(nMesh);
            nodeMeshes.push({ mesh: nMesh, mat: nMat, id: spec.id });

            // Sculpted curved conduit to central core
            const mid = spec.pos.clone().multiplyScalar(0.5);
            mid.y += 0.32;
            const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), mid, spec.pos);
            const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.015, 8, false);
            const tube = new THREE.Mesh(tubeGeo, brassMat);
            reactor.add(tube);

            // Restrained travelling light pulse along conduit
            const bead = new THREE.Mesh(
              new THREE.SphereGeometry(0.042, 10, 10),
              new THREE.MeshBasicMaterial({ color: 0xf8f6f0 })
            );
            reactor.add(bead);
            pulseBeads.push({ bead, curve, offset: idx * 0.25 });
          });

          return {
            onUpdate: (elapsed, selId, hovId) => {
              coreGroup.rotation.y = elapsed * 0.14;
              heart.rotation.y = -elapsed * 0.25;
              heartMat.emissiveIntensity = 0.45 + Math.sin(elapsed * 2.0) * 0.15;

              rings.forEach((r) => {
                r.group.rotation.z += r.speed * 0.012;
              });

              pulseBeads.forEach((pb) => {
                const u = (elapsed * 0.28 + pb.offset) % 1;
                pb.bead.position.copy(pb.curve.getPoint(u));
              });

              nodeMeshes.forEach((nm) => {
                const activeNode = nm.id === selId || nm.id === hovId;
                const targetScale = nm.id === "NEURAL_CORE" ? (activeNode ? 1.06 : 1.0) : activeNode ? 1.32 : 1.0;
                nm.mesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.14);
                if (nm.id !== "NEURAL_CORE") {
                  nm.mat.emissiveIntensity = activeNode ? 0.55 : 0.15;
                  nm.mesh.rotation.y += 0.015;
                }
              });
            },
          };
        }}
      />

      <div className="luxury-panel rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div>
          <span className="font-mono text-[#3A3028] font-semibold">{active.label}</span>
          <span className="mx-2 text-[#69716D]">·</span>
          <span className="text-[#20211F]">{active.desc}</span>
        </div>
        <span className="font-mono text-[11px] px-2.5 py-0.5 rounded bg-[#F8F6F0] border border-[#E5E0D5] text-[#3A3028]">
          {active.metric}
        </span>
      </div>
    </div>
  );
}
