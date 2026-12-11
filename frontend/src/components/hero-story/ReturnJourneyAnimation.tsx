"use client";

import { useEffect, useRef, useState } from "react";
import { ShoppingEnvironment } from "./ShoppingEnvironment";
import { WarehouseEnvironment } from "./WarehouseEnvironment";
import { DoorDeliveryEnvironment } from "./DoorDeliveryEnvironment";
import { GenuineReturnEnvironment } from "./GenuineReturnEnvironment";
import { PolicyMisuseEnvironment } from "./PolicyMisuseEnvironment";
import { DualReturnEnvironment } from "./DualReturnEnvironment";
import { DecisionOutputEnvironment } from "./DecisionOutputEnvironment";
import { SceneCaption } from "./SceneCaption";
import { AnimationControls } from "./AnimationControls";
import {
  getCameraForScene,
  getSceneAtTime,
  MASTER_SCENES,
  TOTAL_CYCLE_MS,
} from "./SceneTimeline";

export function ReturnJourneyAnimation() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [isVisible, setIsVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  const elapsedRef = useRef(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setReducedMotion(true);
      setPlaying(false);
      setProgress(0.68);
    }

    const onVisibility = () => setIsVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);

    const onFsChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);

    let obs: IntersectionObserver | null = null;
    if (containerRef.current && typeof IntersectionObserver !== "undefined") {
      obs = new IntersectionObserver(
        (entries) => setIsVisible(entries[0]?.isIntersecting ?? true),
        { threshold: 0.15 }
      );
      obs.observe(containerRef.current);
    }

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("fullscreenchange", onFsChange);
      obs?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!playing || !isVisible || reducedMotion) return;

    let frameId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.max(0, Math.min(100, now - last));
      last = now;
      elapsedRef.current = (elapsedRef.current + dt) % TOTAL_CYCLE_MS;

      const state = getSceneAtTime(elapsedRef.current);
      setSceneIdx(state.sceneIdx);
      setProgress(state.localP);
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [playing, isVisible, reducedMotion]);

  const handleSelectScene = (idx: number) => {
    const clamped = Math.max(0, Math.min(MASTER_SCENES.length - 1, idx));
    const meta = MASTER_SCENES[clamped];
    elapsedRef.current = meta.startMs;
    setSceneIdx(clamped);
    setProgress(reducedMotion ? 0.68 : 0.08);
  };

  const handleReplayScene = () => {
    const meta = MASTER_SCENES[sceneIdx] || MASTER_SCENES[0];
    elapsedRef.current = meta.startMs;
    setProgress(0);
    if (!reducedMotion) setPlaying(true);
  };

  const handleReplay = () => {
    elapsedRef.current = 0;
    setSceneIdx(0);
    setProgress(0);
    if (!reducedMotion) setPlaying(true);
  };

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore if fullscreen is blocked by browser policy
    }
  };

  const currentScene = MASTER_SCENES[sceneIdx] || MASTER_SCENES[0];
  const cam = reducedMotion ? { x: 0, y: 0, scale: 1 } : getCameraForScene(sceneIdx, progress);

  // Smooth cross-fade edge envelope at start/end of each scene
  const fadeIn = Math.min(1, progress / 0.08);
  const fadeOut = Math.min(1, (1 - progress) / 0.06);
  const sceneOpacity = reducedMotion ? 1 : Math.max(0.25, Math.min(fadeIn, fadeOut));

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === " ") {
          e.preventDefault();
          if (!reducedMotion) setPlaying((v) => !v);
        } else if (e.key === "ArrowRight") {
          handleSelectScene((sceneIdx + 1) % MASTER_SCENES.length);
        } else if (e.key === "ArrowLeft") {
          handleSelectScene((sceneIdx - 1 + MASTER_SCENES.length) % MASTER_SCENES.length);
        } else if (e.key.toLowerCase() === "r") {
          handleReplay();
        }
      }}
      className="relative flex flex-col justify-between w-full h-full rounded-2xl bg-[#FFFFFF] border border-[#E5E0D5] shadow-[0_20px_50px_-15px_rgba(32,39,36,0.08)] p-4 sm:p-5 overflow-hidden focus:outline-none focus:ring-2 focus:ring-[#D9B061]"
      aria-label="RETURNIQ animated customer return journey"
    >
      {/* Top Header Strip */}
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E5E0D5]">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#D9B061]" />
          <span className="text-[11px] font-mono font-semibold uppercase tracking-[0.14em] text-[#202724]">
            THE CUSTOMER RETURN JOURNEY
          </span>
        </div>
        <span className="text-[10px] font-mono text-[#69716D] tabular-nums">
          {String(sceneIdx + 1).padStart(2, "0")} / {String(MASTER_SCENES.length).padStart(2, "0")}
        </span>
      </div>

      {/* Static fallback when JavaScript is disabled */}
      <noscript>
        <div className="mb-2 rounded-lg border border-[#E5E0D5] bg-[#F8F6F0] p-3 text-xs text-[#202724]">
          <strong>RETURNIQ 7-Stage Return Intelligence:</strong> Order Placed → Packed &amp; Dispatched → Courier Delivery → Genuine Grievance vs. Potential Policy Misuse → Structured + Multilingual NLP Analysis → Calibrated P(abusive) &amp; 10:1 Cost-Sensitive Routing (AUTO-APPROVE / INSPECT / ESCALATE).
        </div>
      </noscript>
      {/* Main 2.5D Animated Stage */}
      <div className="relative flex-1 flex items-center justify-center my-2 min-h-[250px] sm:min-h-[300px]">
        <svg
          viewBox="0 0 520 280"
          className="w-full h-full max-h-[340px]"
          role="img"
          aria-label={currentScene.caption}
        >
          {/* Ambient Luxury Stage Frame */}
          <rect x="0" y="0" width="520" height="280" rx="16" fill="#F1F6F4" />

          {/* Subtle Parallax Ambient Gold Motes */}
          <g fill="#D9B061" fillOpacity="0.22">
            <circle cx={60 + Math.sin(progress * Math.PI * 2) * 6} cy="42" r="2" />
            <circle cx={468 - Math.cos(progress * Math.PI * 2) * 5} cy="56" r="1.8" />
            <circle cx={260 + Math.sin(progress * Math.PI) * 8} cy="16" r="1.5" />
          </g>

          {/* Camera-Tracked Scene Layer */}
          <g
            opacity={sceneOpacity}
            transform={`translate(${260 + cam.x}, ${140 + cam.y}) scale(${cam.scale}) translate(-260, -140)`}
          >
            {sceneIdx === 0 && <ShoppingEnvironment p={progress} />}
            {sceneIdx === 1 && <WarehouseEnvironment p={progress} />}
            {sceneIdx === 2 && <DoorDeliveryEnvironment p={progress} />}
            {sceneIdx === 3 && <GenuineReturnEnvironment p={progress} />}
            {sceneIdx === 4 && <PolicyMisuseEnvironment p={progress} />}
            {sceneIdx === 5 && <DualReturnEnvironment p={progress} />}
            {sceneIdx === 6 && <DecisionOutputEnvironment p={progress} />}
          </g>
        </svg>
      </div>

      {/* Scene Progress Bar */}
      <div className="w-full h-1 rounded-full bg-[#E5E0D5] overflow-hidden mb-2.5">
        <div
          className="h-full bg-[#D9B061] transition-[width] duration-75"
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
      </div>

      {/* Caption & Interactive Controls */}
      <div className="space-y-2.5">
        <SceneCaption
          sceneNumber={sceneIdx + 1}
          totalScenes={MASTER_SCENES.length}
          caption={currentScene.caption}
          subtitle={currentScene.subtitle}
        />
        <AnimationControls
          playing={playing && !reducedMotion}
          onTogglePlay={() => !reducedMotion && setPlaying((v) => !v)}
          onReplay={handleReplay}
          onReplayScene={handleReplayScene}
          onPrevScene={() => handleSelectScene((sceneIdx - 1 + MASTER_SCENES.length) % MASTER_SCENES.length)}
          onNextScene={() => handleSelectScene((sceneIdx + 1) % MASTER_SCENES.length)}
          activeScene={sceneIdx}
          totalScenes={MASTER_SCENES.length}
          onSelectScene={handleSelectScene}
          fullscreen={fullscreen}
          onToggleFullscreen={handleToggleFullscreen}
          sceneLabels={MASTER_SCENES.map((s) => s.caption)}
        />
      </div>
    </div>
  );
}
