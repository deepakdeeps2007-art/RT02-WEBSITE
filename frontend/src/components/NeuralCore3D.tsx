"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export function NeuralCore3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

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
      const width = el.clientWidth || 440;
      const height = el.clientHeight || 440;
      const isMobile = width < 360 || window.innerWidth < 768;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
      camera.position.z = 5.4;

      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
      renderer.setSize(width, height, false);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.display = "block";
      el.innerHTML = "";
      el.appendChild(renderer.domElement);

      const coreGroup = new THREE.Group();
      scene.add(coreGroup);

      // Inner glowing neural wireframe sphere
      const icoGeo = new THREE.IcosahedronGeometry(1.38, isMobile ? 1 : 2);
      const wireMat = new THREE.MeshBasicMaterial({
        color: 0x00e5ff,
        wireframe: true,
        transparent: true,
        opacity: 0.28,
      });
      const wireMesh = new THREE.Mesh(icoGeo, wireMat);
      coreGroup.add(wireMesh);

      // Neural nodes on sphere vertices
      const posAttr = icoGeo.attributes.position;
      const nodeGeo = new THREE.BufferGeometry();
      nodeGeo.setAttribute("position", posAttr.clone());
      const nodeMat = new THREE.PointsMaterial({
        color: 0x67e8f9,
        size: isMobile ? 0.09 : 0.075,
        transparent: true,
        opacity: 0.95,
      });
      const nodePoints = new THREE.Points(nodeGeo, nodeMat);
      coreGroup.add(nodePoints);

      // Inner violet core
      const innerGeo = new THREE.SphereGeometry(0.68, 24, 24);
      const innerMat = new THREE.MeshBasicMaterial({
        color: 0x8b5cf6,
        transparent: true,
        opacity: 0.22,
        wireframe: true,
      });
      const innerMesh = new THREE.Mesh(innerGeo, innerMat);
      coreGroup.add(innerMesh);

      // 3 Orbital rings (Cyan, Blue, Magenta/Violet)
      const ringConfigs = [
        { r: 1.95, color: 0x00e5ff, rx: 1.15, ry: 0.35, opacity: 0.45 },
        { r: 2.22, color: 0x2675ff, rx: -0.75, ry: 0.85, opacity: 0.35 },
        { r: 2.45, color: 0xec4899, rx: 0.45, ry: -1.1, opacity: 0.28 },
      ];
      const rings: THREE.Mesh[] = [];
      const ringGeos: THREE.TorusGeometry[] = [];
      const ringMats: THREE.MeshBasicMaterial[] = [];

      ringConfigs.forEach((cfg) => {
        const rg = new THREE.TorusGeometry(cfg.r, 0.012, 8, 96);
        const rm = new THREE.MeshBasicMaterial({
          color: cfg.color,
          transparent: true,
          opacity: cfg.opacity,
        });
        const ring = new THREE.Mesh(rg, rm);
        ring.rotation.set(cfg.rx, cfg.ry, 0);
        coreGroup.add(ring);
        rings.push(ring);
        ringGeos.push(rg);
        ringMats.push(rm);
      });

      // Ambient floating neural particles
      const pCount = isMobile ? 90 : 220;
      const pPositions = new Float32Array(pCount * 3);
      for (let i = 0; i < pCount; i++) {
        const radius = 1.8 + Math.random() * 1.9;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        pPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
        pPositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
        pPositions[i * 3 + 2] = radius * Math.cos(phi);
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
      const pMat = new THREE.PointsMaterial({
        color: 0xa855f7,
        size: 0.04,
        transparent: true,
        opacity: 0.75,
      });
      const particles = new THREE.Points(pGeo, pMat);
      scene.add(particles);

      let targetX = 0;
      let targetY = 0;
      const onPointerMove = (e: PointerEvent) => {
        const rect = el.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        targetX = nx * 0.35;
        targetY = ny * 0.25;
      };
      el.addEventListener("pointermove", onPointerMove);

      const onResize = () => {
        if (!el || !renderer) return;
        const w = el.clientWidth || 320;
        const h = el.clientHeight || 320;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      };
      window.addEventListener("resize", onResize);
      const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null;
      ro?.observe(el);

      let t = 0;
      const animate = () => {
        frameId = requestAnimationFrame(animate);
        t += 0.008;
        coreGroup.rotation.y += 0.003 + (targetX - coreGroup.rotation.y) * 0.025;
        coreGroup.rotation.x += (targetY - coreGroup.rotation.x) * 0.025;
        innerMesh.rotation.y -= 0.004;
        const pulse = 1 + Math.sin(t * 2) * 0.035;
        innerMesh.scale.set(pulse, pulse, pulse);
        rings[0].rotation.z += 0.0035;
        rings[1].rotation.z -= 0.0025;
        rings[2].rotation.x += 0.002;
        particles.rotation.y += 0.0012;
        renderer?.render(scene, camera);
      };
      animate();

      return () => {
        cancelAnimationFrame(frameId);
        el.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("resize", onResize);
        ro?.disconnect();
        icoGeo.dispose();
        wireMat.dispose();
        nodeGeo.dispose();
        nodeMat.dispose();
        innerGeo.dispose();
        innerMat.dispose();
        pGeo.dispose();
        pMat.dispose();
        ringGeos.forEach((g) => g.dispose());
        ringMats.forEach((m) => m.dispose());
        renderer?.dispose();
      };
    } catch {
      setFallback(true);
    }
  }, []);

  if (fallback) {
    return (
      <div className="relative flex items-center justify-center w-full h-[340px] sm:h-[420px]">
        <div className="absolute h-64 w-64 rounded-full bg-[#00E5FF]/10 blur-3xl" />
        <svg viewBox="0 0 240 240" className="w-64 h-64 text-[#00E5FF]" aria-label="Neural Intelligence Core">
          <circle cx="120" cy="120" r="92" fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="6 4" />
          <circle cx="120" cy="120" r="68" fill="none" stroke="#8B5CF6" strokeOpacity="0.5" strokeWidth="1.2" />
          <polygon points="120,38 190,80 190,160 120,202 50,160 50,80" fill="none" stroke="#00E5FF" strokeOpacity="0.65" strokeWidth="1.5" />
          <circle cx="120" cy="120" r="22" fill="#8B5CF6" fillOpacity="0.25" stroke="#00E5FF" strokeWidth="1.5" />
        </svg>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[340px] sm:h-[440px] flex items-center justify-center">
      <div className="pointer-events-none absolute h-72 w-72 rounded-full bg-[#00E5FF]/10 blur-3xl" />
      <div className="pointer-events-none absolute h-56 w-56 rounded-full bg-[#8B5CF6]/15 blur-3xl" />
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" aria-label="Interactive 3D Neural Intelligence Core" />
    </div>
  );
}
