"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { createOrbitalRings } from "./OrbitalRing";
import { createNeuralParticles } from "./NeuralParticles";

function disposeObjectTree(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    if (mesh.material) {
      if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
      else mesh.material.dispose();
    }
  });
}

export function IntelligenceCore3D({ settling = false }: { settling?: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);
  const settlingRef = useRef(settling);
  settlingRef.current = settling;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setFallback(true);
      return;
    }

    let renderer: THREE.WebGLRenderer | null = null;
    let frameId = 0;

    try {
      const width = el.clientWidth || 380;
      const height = el.clientHeight || 320;
      const isMobile = width < 360 || window.innerWidth < 768;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
      camera.position.set(0, 0.15, 5.2);

      // Warm studio lighting
      scene.add(new THREE.AmbientLight(0xf8f6f0, 0.92));
      const keyLight = new THREE.DirectionalLight(0xd9b061, 1.2);
      keyLight.position.set(3, 5, 4);
      scene.add(keyLight);
      const rimLight = new THREE.DirectionalLight(0x3a3028, 0.45);
      rimLight.position.set(-4, -3, -3);
      scene.add(rimLight);

      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
      renderer.setSize(width, height, false);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.display = "block";
      el.innerHTML = "";
      el.appendChild(renderer.domElement);

      const coreGroup = new THREE.Group();
      scene.add(coreGroup);

      // Metallic Champagne Gold wireframe neural sphere
      const outerGeo = new THREE.IcosahedronGeometry(1.08, isMobile ? 1 : 2);
      const outerMat = new THREE.MeshBasicMaterial({
        color: 0xd9b061,
        wireframe: true,
        transparent: true,
        opacity: 0.0,
      });
      const outerMesh = new THREE.Mesh(outerGeo, outerMat);
      coreGroup.add(outerMesh);

      // Fine interconnected golden neural nodes
      const nodeGeo = new THREE.BufferGeometry();
      nodeGeo.setAttribute("position", outerGeo.attributes.position.clone());
      const nodeMat = new THREE.PointsMaterial({
        color: 0xb88a44,
        size: isMobile ? 0.075 : 0.06,
        transparent: true,
        opacity: 0.0,
      });
      const nodePoints = new THREE.Points(nodeGeo, nodeMat);
      coreGroup.add(nodePoints);

      // Refined central Deep Charcoal geometric element
      const centerGeo = new THREE.OctahedronGeometry(0.54, 0);
      const centerMat = new THREE.MeshStandardMaterial({
        color: 0x202724,
        roughness: 0.35,
        metalness: 0.45,
      });
      const centerMesh = new THREE.Mesh(centerGeo, centerMat);
      coreGroup.add(centerMesh);

      // Travelling champagne-gold light ring along pathways
      const sweepGeo = new THREE.RingGeometry(1.12, 1.15, 64);
      const sweepMat = new THREE.MeshBasicMaterial({
        color: 0xd9b061,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.4,
      });
      const sweepRing = new THREE.Mesh(sweepGeo, sweepMat);
      sweepRing.rotation.x = Math.PI / 2;
      coreGroup.add(sweepRing);

      const rings = createOrbitalRings(coreGroup);
      const particles = createNeuralParticles(coreGroup, isMobile);

      // Pointer parallax (subtle)
      let targetRx = 0;
      let targetRy = 0;
      const onPointerMove = (e: PointerEvent) => {
        const rect = el.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        targetRy = nx * 0.22;
        targetRx = -ny * 0.14;
      };
      window.addEventListener("pointermove", onPointerMove);

      const onResize = () => {
        if (!el || !renderer) return;
        const w = el.clientWidth || 320;
        const h = el.clientHeight || 280;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      };
      const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null;
      ro?.observe(el);

      const clock = new THREE.Clock();
      const animate = () => {
        frameId = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();

        // Phase 1: Formation (0 -> 0.85s)
        const form = Math.min(1, t / 0.85);
        const ease = 1 - Math.pow(1 - form, 3);
        outerMesh.scale.setScalar(0.55 + 0.45 * ease);
        outerMat.opacity = 0.7 * ease;
        nodeMat.opacity = 0.92 * ease;
        centerMesh.scale.setScalar(0.6 + 0.4 * ease);

        // Phase 2 & 3: Slow intelligence rotation + restrained light sweep
        const speedFactor = settlingRef.current ? 0.35 : 1.0;
        coreGroup.rotation.y += (0.0035 * speedFactor) + (targetRy - coreGroup.rotation.y * 0.1) * 0.02;
        coreGroup.rotation.x += (targetRx - coreGroup.rotation.x) * 0.04;
        centerMesh.rotation.y -= 0.005 * speedFactor;

        const pulse = 1 + Math.sin(t * 2.2) * 0.03;
        nodeMat.size = (isMobile ? 0.075 : 0.06) * pulse;
        sweepRing.position.y = Math.sin(t * 1.4) * 0.92;

        rings.forEach((r) => {
          r.mesh.rotation.x += r.speedX * speedFactor;
          r.mesh.rotation.y += r.speedY * speedFactor;
          r.mesh.rotation.z += r.speedZ * speedFactor;
        });

        particles.points.rotation.y -= 0.0012 * speedFactor;
        if (settlingRef.current) {
          particles.material.opacity = Math.max(0.1, particles.material.opacity - 0.02);
        }

        renderer?.render(scene, camera);
      };
      animate();

      return () => {
        cancelAnimationFrame(frameId);
        window.removeEventListener("pointermove", onPointerMove);
        ro?.disconnect();
        disposeObjectTree(scene);
        renderer?.dispose();
      };
    } catch {
      setFallback(true);
    }
  }, []);

  if (fallback) {
    return (
      <div className="w-full h-[260px] sm:h-[320px] flex items-center justify-center">
        <svg viewBox="0 0 220 220" className="w-52 h-52" aria-label="RETURNIQ Intelligence Core">
          <circle cx="110" cy="110" r="88" fill="none" stroke="#D9B061" strokeWidth="1.3" strokeOpacity="0.65" />
          <circle cx="110" cy="110" r="68" fill="none" stroke="#B88A44" strokeWidth="1" strokeDasharray="6 4" />
          <polygon points="110,36 174,73 174,147 110,184 46,147 46,73" fill="#F8F6F0" stroke="#D9B061" strokeWidth="1.5" />
          <polygon points="110,74 141,110 110,146 79,110" fill="#202724" />
        </svg>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="w-full h-[260px] sm:h-[320px] select-none"
      aria-label="RETURNIQ 3D Intelligence Core"
    />
  );
}
