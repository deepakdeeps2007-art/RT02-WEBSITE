"use client";

import { ChevronLeft, ChevronRight, Maximize2, Minimize2, Pause, Play, RotateCcw, StepBack } from "lucide-react";

interface AnimationControlsProps {
  playing: boolean;
  onTogglePlay: () => void;
  onReplay: () => void;
  onReplayScene: () => void;
  onPrevScene: () => void;
  onNextScene: () => void;
  activeScene: number;
  totalScenes: number;
  onSelectScene: (idx: number) => void;
  fullscreen: boolean;
  onToggleFullscreen: () => void;
  sceneLabels: string[];
}

export function AnimationControls({
  playing,
  onTogglePlay,
  onReplay,
  onReplayScene,
  onPrevScene,
  onNextScene,
  activeScene,
  totalScenes,
  onSelectScene,
  fullscreen,
  onToggleFullscreen,
  sceneLabels,
}: AnimationControlsProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-[#E5E0D5]">
      {/* Selectable Scene Stepper */}
      <div className="flex items-center gap-1.5" role="tablist" aria-label="Customer return journey scenes">
        {Array.from({ length: totalScenes }).map((_, idx) => {
          const active = idx === activeScene;
          return (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={`Jump to scene ${idx + 1}`}
              title={sceneLabels[idx] || `Scene ${idx + 1}`}
              onClick={() => onSelectScene(idx)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                active ? "w-8 bg-[#D9B061]" : "w-2.5 bg-[#E5E0D5] hover:bg-[#B88A44]"
              }`}
            />
          );
        })}
      </div>

      {/* Play / Pause / Prev / Next / Scene Replay / Full Replay / Fullscreen */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={onPrevScene}
          className="inline-flex items-center justify-center p-1.5 rounded bg-[#F8F6F0] border border-[#E5E0D5] text-[#202724] hover:border-[#D9B061] transition-colors cursor-pointer"
          aria-label="Previous scene"
          title="Previous scene"
        >
          <ChevronLeft className="h-3 w-3 text-[#B88A44]" />
        </button>

        <button
          type="button"
          onClick={onTogglePlay}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#F8F6F0] border border-[#E5E0D5] text-[11px] font-mono text-[#202724] hover:border-[#D9B061] transition-colors cursor-pointer"
          aria-label={playing ? "Pause story animation" : "Play story animation"}
        >
          {playing ? <Pause className="h-3 w-3 text-[#B88A44]" /> : <Play className="h-3 w-3 text-[#278768]" />}
          <span>{playing ? "Pause" : "Play"}</span>
        </button>

        <button
          type="button"
          onClick={onNextScene}
          className="inline-flex items-center justify-center p-1.5 rounded bg-[#F8F6F0] border border-[#E5E0D5] text-[#202724] hover:border-[#D9B061] transition-colors cursor-pointer"
          aria-label="Next scene"
          title="Next scene"
        >
          <ChevronRight className="h-3 w-3 text-[#B88A44]" />
        </button>

        <button
          type="button"
          onClick={onReplayScene}
          className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#F8F6F0] border border-[#E5E0D5] text-[11px] font-mono text-[#202724] hover:border-[#D9B061] transition-colors cursor-pointer"
          aria-label="Replay current scene"
          title="Replay current scene"
        >
          <StepBack className="h-3 w-3 text-[#B88A44]" />
          <span className="hidden sm:inline">Scene</span>
        </button>

        <button
          type="button"
          onClick={onReplay}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#F8F6F0] border border-[#E5E0D5] text-[11px] font-mono text-[#202724] hover:border-[#D9B061] transition-colors cursor-pointer"
          aria-label="Replay story from start"
        >
          <RotateCcw className="h-3 w-3 text-[#B88A44]" />
          <span>Replay</span>
        </button>

        <button
          type="button"
          onClick={onToggleFullscreen}
          className="inline-flex items-center justify-center p-1.5 rounded bg-[#F8F6F0] border border-[#E5E0D5] text-[#202724] hover:border-[#D9B061] transition-colors cursor-pointer"
          aria-label={fullscreen ? "Exit fullscreen presentation" : "Enter fullscreen presentation"}
          title={fullscreen ? "Exit fullscreen" : "Fullscreen presentation"}
        >
          {fullscreen ? <Minimize2 className="h-3 w-3 text-[#B88A44]" /> : <Maximize2 className="h-3 w-3 text-[#B88A44]" />}
        </button>
      </div>
    </div>
  );
}
