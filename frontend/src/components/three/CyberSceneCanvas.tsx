"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RotateCcw, ZoomIn, ZoomOut } from "lucide-react";

export interface CyberSceneSetupContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  root: THREE.Group;
  isMobile: boolean;
  /** Push interactive meshes with userData.nodeId to enable hover & click raycasting */
  interactiveMeshes: THREE.Object3D[];
}

export type CyberSceneUpdateFn = (elapsed: number, selectedId: string | null, hoveredId: string | null) => void;

interface CyberSceneCanvasProps {
  title: string;
  subtitle?: string;
  heightClass?: string;
  cameraPosition?: [number, number, number];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  fallbackVisual?: React.ReactNode;
  buildScene: (ctx: CyberSceneSetupContext) => {
    onUpdate?: CyberSceneUpdateFn;
    dispose?: () => void;
  };
  /** Rebuilds scene cleanly when key data changes */
  sceneKey?: string;
  /** Keyboard-accessible selector buttons rendered below/alongside the 3D viewport */
  controls?: { id: string; label: string; color?: string }[];
}

function disposeObjectTree(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => m.dispose());
      } else {
        mesh.material.dispose();
      }
    }
  });
}

export function CyberSceneCanvas({
  title,
  subtitle,
  heightClass = "h-[300px] sm:h-[360px]",
  cameraPosition = [0, 0.35, 6.2],
  selectedId = null,
  onSelect,
  fallbackVisual,
  buildScene,
  sceneKey = "default",
  controls,
}: CyberSceneCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [zoomScale, setZoomScale] = useState(1);

  const selectedRef = useRef(selectedId);
  const hoveredRef = useRef(hoveredId);
  const zoomRef = useRef(zoomScale);
  const dragOffsetRef = useRef({ rx: 0, ry: 0 });
  const onSelectRef = useRef(onSelect);
  const buildSceneRef = useRef(buildScene);

  selectedRef.current = selectedId;
  hoveredRef.current = hoveredId;
  zoomRef.current = zoomScale;
  onSelectRef.current = onSelect;
  buildSceneRef.current = buildScene;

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
    let customDispose: (() => void) | undefined;

    try {
      const width = el.clientWidth || 480;
      const height = el.clientHeight || 340;
      const isMobile = width < 400 || window.innerWidth < 768;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
      const baseCamZ = cameraPosition[2];
      camera.position.set(cameraPosition[0], cameraPosition[1], cameraPosition[2]);
      camera.lookAt(0, 0, 0);

      // Warm studio lighting for luxury architectural sculptures
      const hemi = new THREE.HemisphereLight(0xf8f6f0, 0x3a3028, 0.85);
      scene.add(hemi);
      const ambient = new THREE.AmbientLight(0xf8f6f0, 0.45);
      scene.add(ambient);
      const keyLight = new THREE.DirectionalLight(0xfff5e0, 1.35);
      keyLight.position.set(4, 6, 5);
      scene.add(keyLight);
      const rimLight = new THREE.DirectionalLight(0xd9b061, 0.75);
      rimLight.position.set(-4, 2, -4);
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

      const root = new THREE.Group();
      scene.add(root);

      const interactiveMeshes: THREE.Object3D[] = [];
      const built = buildSceneRef.current({
        scene,
        camera,
        root,
        isMobile,
        interactiveMeshes,
      });
      customDispose = built.dispose;

      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      let isDragging = false;
      let pointerDownPos = { x: 0, y: 0 };
      let lastPointer = { x: 0, y: 0 };
      let hoverParallax = { x: 0, y: 0 };

      const updatePointerNDC = (e: PointerEvent) => {
        const rect = el.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      };

      const onPointerDown = (e: PointerEvent) => {
        isDragging = true;
        pointerDownPos = { x: e.clientX, y: e.clientY };
        lastPointer = { x: e.clientX, y: e.clientY };
      };

      const onPointerMove = (e: PointerEvent) => {
        updatePointerNDC(e);
        hoverParallax = { x: pointer.x * 0.18, y: -pointer.y * 0.12 };

        if (isDragging) {
          const dx = e.clientX - lastPointer.x;
          const dy = e.clientY - lastPointer.y;
          dragOffsetRef.current.ry += dx * 0.008;
          dragOffsetRef.current.rx = Math.max(
            -0.8,
            Math.min(0.8, dragOffsetRef.current.rx + dy * 0.006)
          );
          lastPointer = { x: e.clientX, y: e.clientY };
        }

        if (interactiveMeshes.length > 0) {
          raycaster.setFromCamera(pointer, camera);
          const hits = raycaster.intersectObjects(interactiveMeshes, false);
          const hitId = hits[0]?.object?.userData?.nodeId as string | undefined;
          setHoveredId(hitId ?? null);
          el.style.cursor = hitId ? "pointer" : isDragging ? "grabbing" : "grab";
        }
      };

      const onPointerUp = (e: PointerEvent) => {
        const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
        isDragging = false;
        if (dist < 6 && interactiveMeshes.length > 0) {
          updatePointerNDC(e);
          raycaster.setFromCamera(pointer, camera);
          const hits = raycaster.intersectObjects(interactiveMeshes, false);
          const hitId = hits[0]?.object?.userData?.nodeId as string | undefined;
          if (hitId && onSelectRef.current) {
            onSelectRef.current(hitId);
          }
        }
      };

      el.addEventListener("pointerdown", onPointerDown);
      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", onPointerUp);

      const onResize = () => {
        if (!el || !renderer) return;
        const w = el.clientWidth || 320;
        const h = el.clientHeight || 280;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      };
      window.addEventListener("resize", onResize);
      const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null;
      ro?.observe(el);

      const clock = new THREE.Clock();
      const animate = () => {
        frameId = requestAnimationFrame(animate);
        const elapsed = clock.getElapsedTime();
        camera.position.z += (baseCamZ / zoomRef.current - camera.position.z) * 0.1;
        camera.lookAt(0, 0, 0);
        if (!isDragging) {
          dragOffsetRef.current.rx *= 0.96;
          dragOffsetRef.current.ry *= 0.96;
        }
        root.rotation.y += (dragOffsetRef.current.ry + hoverParallax.x - root.rotation.y) * 0.08;
        root.rotation.x += (dragOffsetRef.current.rx + hoverParallax.y - root.rotation.x) * 0.08;
        built.onUpdate?.(elapsed, selectedRef.current, hoveredRef.current);
        renderer?.render(scene, camera);
      };
      animate();

      return () => {
        cancelAnimationFrame(frameId);
        el.removeEventListener("pointerdown", onPointerDown);
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerup", onPointerUp);
        window.removeEventListener("resize", onResize);
        ro?.disconnect();
        customDispose?.();
        disposeObjectTree(scene);
        renderer?.dispose();
      };
    } catch {
      setFallback(true);
    }
  }, [sceneKey]);

  return (
    <div className="luxury-panel rounded-xl p-4 sm:p-5 space-y-3 relative overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-widest text-[#B88A44] font-semibold">
            {title}
          </div>
          {subtitle && (
            <p className="text-xs text-[#69716D] mt-0.5">{subtitle}</p>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          {hoveredId && (
            <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#F8F8F4] border border-[#D9B061] text-[#171717]">
              NODE: {hoveredId}
            </span>
          )}
          <button
            type="button"
            onClick={() => setZoomScale((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
            className="p-1.5 rounded bg-[#F8F8F4] border border-[#E7E2D8] text-[#5B4632] hover:border-[#D9B061] hover:text-[#171717]"
            aria-label="Zoom in 3D view"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoomScale((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))}
            className="p-1.5 rounded bg-[#F8F8F4] border border-[#E7E2D8] text-[#5B4632] hover:border-[#D9B061] hover:text-[#171717]"
            aria-label="Zoom out 3D view"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setZoomScale(1);
              dragOffsetRef.current = { rx: 0, ry: 0 };
            }}
            className="p-1.5 rounded bg-[#F8F8F4] border border-[#E7E2D8] text-[#5B4632] hover:border-[#D9B061] hover:text-[#171717]"
            aria-label="Reset 3D camera"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {fallback ? (
        <div className={`w-full ${heightClass} flex items-center justify-center rounded-lg bg-[#F8F8F4] border border-[#E5D1A8] p-4`}>
          {fallbackVisual || (
            <div className="text-center space-y-2">
              <div className="h-16 w-16 mx-auto rounded-full border-2 border-[#D9B061] bg-[#FFFFFF] flex items-center justify-center font-mono text-xs text-[#171717]">
                3D
              </div>
              <p className="font-mono text-xs text-[#69716D]">
                Static / Reduced-Motion Mode Active — All interactive controls remain available below.
              </p>
            </div>
          )}
        </div>
      ) : (
        <div
          ref={containerRef}
          className={`w-full ${heightClass} rounded-lg bg-gradient-to-b from-[#F8F6F0] to-[#E5E0D5]/55 border border-[#E5E0D5] overflow-hidden select-none`}
          aria-label={title}
        />
      )}

      {controls && controls.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#69716D]">
            Inspect Node:
          </span>
          {controls.map((c) => {
            const active = selectedId === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelect?.(c.id)}
                className={`px-2.5 py-1 rounded font-mono text-[11px] transition-all border cursor-pointer ${
                  active
                    ? "bg-[#202724] border-[#D9B061] text-[#F8F6F0] shadow-[0_2px_10px_rgba(32,39,36,0.16)]"
                    : "bg-[#F8F6F0] border-[#E5E0D5] text-[#3A3028] hover:border-[#B88A44] hover:text-[#20211F]"
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
