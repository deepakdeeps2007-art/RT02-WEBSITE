"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { buildShoppingScene, ShoppingStaticIllustration } from "./ShoppingScene";
import { buildGenuineReturnScene, GenuineStaticIllustration } from "./GenuineReturnScene";
import { buildMisuseScenarioScene, MisuseStaticIllustration } from "./MisuseScenarioScene";
import { buildNeuralAnalysisScene, NeuralAnalysisStaticIllustration } from "./NeuralAnalysisScene";
import { buildDecisionOutputScene, DecisionOutputBadges } from "./DecisionOutputScene";

function disposeTree(obj: THREE.Object3D) {
  obj.traverse((child) => {
    const m = child as THREE.Mesh;
    if (m.geometry) m.geometry.dispose();
    if (m.material) {
      if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
      else m.material.dispose();
    }
  });
}

export function LoadingScene3D({ sceneIndex }: { sceneIndex: number }) {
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
      const height = el.clientHeight || 220;
      const isMobile = width < 380 || window.innerWidth < 768;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
      camera.position.set(0, 0.45, 4.3);
      camera.lookAt(0, -0.1, 0);

      const ambient = new THREE.AmbientLight(0xf8f6f0, 0.95);
      scene.add(ambient);
      const key = new THREE.DirectionalLight(0xd9b061, 1.15);
      key.position.set(3, 5, 4);
      scene.add(key);

      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
      renderer.setSize(width, height, false);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.display = "block";
      el.innerHTML = "";
      el.appendChild(renderer.domElement);

      const stageGroup = new THREE.Group();
      scene.add(stageGroup);

      let updateFn: (t: number) => void = () => {};
      if (sceneIndex === 0) updateFn = buildShoppingScene(stageGroup);
      else if (sceneIndex === 1) updateFn = buildGenuineReturnScene(stageGroup);
      else if (sceneIndex === 2) updateFn = buildMisuseScenarioScene(stageGroup);
      else if (sceneIndex === 3) updateFn = buildNeuralAnalysisScene(stageGroup, false);
      else if (sceneIndex === 4) updateFn = buildNeuralAnalysisScene(stageGroup, true);
      else updateFn = buildDecisionOutputScene(stageGroup);

      const onResize = () => {
        if (!el || !renderer) return;
        const w = el.clientWidth || 320;
        const h = el.clientHeight || 200;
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
        updateFn(t);
        renderer?.render(scene, camera);
      };
      animate();

      return () => {
        cancelAnimationFrame(frameId);
        ro?.disconnect();
        disposeTree(scene);
        renderer?.dispose();
      };
    } catch {
      setFallback(true);
    }
  }, [sceneIndex]);

  if (fallback) {
    return (
      <div className="w-full h-[210px] sm:h-[240px] flex items-center justify-center rounded-xl bg-[#F8F6F0] border border-[#E5E0D5] p-4">
        {sceneIndex === 0 && <ShoppingStaticIllustration />}
        {sceneIndex === 1 && <GenuineStaticIllustration />}
        {sceneIndex === 2 && <MisuseStaticIllustration />}
        {(sceneIndex === 3 || sceneIndex === 4) && <NeuralAnalysisStaticIllustration />}
        {sceneIndex >= 5 && <DecisionOutputBadges />}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="w-full h-[210px] sm:h-[240px] rounded-xl bg-gradient-to-b from-[#F8F6F0] to-[#F1F6F4] border border-[#E5E0D5] overflow-hidden"
      aria-hidden="true"
    />
  );
}
