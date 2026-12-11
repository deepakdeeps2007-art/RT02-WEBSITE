"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { ReturnIQBrandMark } from "@/components/AppShell";
import { LoadingProgress } from "./LoadingProgress";
import { SCENE_01_META } from "./ShoppingScene";
import { SCENE_02_META } from "./GenuineReturnScene";
import { SCENE_03_META } from "./MisuseScenarioScene";
import { SCENE_04_META, SCENE_05_META } from "./NeuralAnalysisScene";
import { SCENE_06_META, DecisionOutputBadges } from "./DecisionOutputScene";

const LoadingScene3D = dynamic(
  () => import("./LoadingScene3D").then((m) => m.LoadingScene3D),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[210px] sm:h-[240px] rounded-xl bg-[#F8F6F0] border border-[#E5E0D5] flex items-center justify-center">
        <span className="font-mono text-xs text-[#69716D]">Initialising 3D story stage...</span>
      </div>
    ),
  }
);

const ALL_SCENES = [
  SCENE_01_META,
  SCENE_02_META,
  SCENE_03_META,
  SCENE_04_META,
  SCENE_05_META,
  SCENE_06_META,
];

interface ReturnIQLoadingScreenProps {
  variant?: "fullscreen" | "compact";
  progress?: number;
  statusMessage?: string;
  onDismiss?: () => void;
  autoAdvance?: boolean;
}

export function ReturnIQLoadingScreen({
  variant = "fullscreen",
  progress = 65,
  statusMessage = "Initialising the analysis environment...",
  onDismiss,
  autoAdvance = true,
}: ReturnIQLoadingScreenProps) {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [analysisStageIdx, setAnalysisStageIdx] = useState(0);

  useEffect(() => {
    if (!autoAdvance || variant === "compact") return;
    const timer = setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % ALL_SCENES.length);
    }, 2200);
    return () => clearInterval(timer);
  }, [autoAdvance, variant]);

  useEffect(() => {
    if (sceneIdx !== 4) return;
    const stageTimer = setInterval(() => {
      setAnalysisStageIdx((prev) => (prev + 1) % SCENE_05_META.stages.length);
    }, 550);
    return () => clearInterval(stageTimer);
  }, [sceneIdx]);

  if (variant === "compact") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="min-h-[60vh] flex flex-col items-center justify-center px-4 py-12 bg-[#F1F6F4]"
      >
        <div className="luxury-panel rounded-xl p-6 max-w-md w-full text-center space-y-4">
          <ReturnIQBrandMark className="h-10 w-10 mx-auto" />
          <div>
            <div className="font-serif text-xl font-semibold text-[#20211F]">RETURNIQ</div>
            <p className="font-mono text-[11px] text-[#69716D] mt-1">{statusMessage}</p>
          </div>
          <div className="w-full h-1 rounded-full bg-[#E5E0D5] overflow-hidden">
            <div className="h-full w-2/3 bg-[#D9B061] animate-pulse rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  const activeScene = ALL_SCENES[sceneIdx];

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 bg-[#F1F6F4]/98 backdrop-blur-md flex flex-col justify-between px-4 sm:px-8 py-6 overflow-y-auto"
    >
      {/* Top: Brand Header + Skip */}
      <div className="max-w-4xl w-full mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <ReturnIQBrandMark className="h-9 w-9" />
          <div>
            <div className="font-serif text-xl font-bold tracking-wide text-[#20211F] leading-none">
              RETURNIQ
            </div>
            <div className="font-mono text-[10px] text-[#B88A44] tracking-widest uppercase mt-1">
              ZENITH&apos;26 · RT-02 · UV ENGINEERS
            </div>
          </div>
        </div>

        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#202724] text-[#F8F6F0] text-xs font-medium hover:bg-[#3A3028] border border-[#D9B061]/50 transition-colors cursor-pointer"
          >
            <span>Enter Platform</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#D9B061]" />
            <span className="sr-only">Close loading story</span>
          </button>
        )}
      </div>

      {/* Centre: 3D Human Story Stage */}
      <div className="max-w-3xl w-full mx-auto my-4 luxury-panel rounded-2xl p-5 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[10px] uppercase tracking-widest px-2.5 py-1 rounded bg-[#F8F6F0] border border-[#E5E0D5] text-[#3A3028] font-semibold">
            SCENE 0{sceneIdx + 1} {"//"} {activeScene.caption}
          </span>
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              className="p-1 text-[#69716D] hover:text-[#20211F]"
              aria-label="Skip story"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <LoadingScene3D sceneIndex={sceneIdx} />

        <div className="text-center space-y-2">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#20211F]">
            {activeScene.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#69716D] max-w-xl mx-auto">
            {activeScene.detail}
          </p>

          {/* Scene 05: Sequential Pipeline Stage Labels */}
          {sceneIdx === 4 && (
            <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
              <span className="font-mono text-[11px] px-3 py-1 rounded bg-[#202724] text-[#D9B061] border border-[#B88A44]">
                {SCENE_05_META.stages[analysisStageIdx]}
              </span>
              <span className="font-mono text-[10px] text-[#69716D]">
                STRUCTURED DATA + CUSTOMER TEXT
              </span>
            </div>
          )}

          {/* Scene 06: Three-Way Decision Output Cards */}
          {sceneIdx === 5 && (
            <div className="pt-2">
              <DecisionOutputBadges />
            </div>
          )}
        </div>
      </div>

      {/* Bottom: Progress & Tagline */}
      <div className="max-w-3xl w-full mx-auto space-y-3 text-center">
        <LoadingProgress
          progress={progress}
          statusMessage={statusMessage}
          activeSceneIndex={sceneIdx}
          totalScenes={ALL_SCENES.length}
          onSelectScene={setSceneIdx}
        />
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B88A44]">
          INTELLIGENCE BEHIND EVERY RETURN.
        </p>
      </div>
    </div>
  );
}
