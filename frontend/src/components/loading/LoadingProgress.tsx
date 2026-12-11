"use client";

interface LoadingProgressProps {
  progress: number; // 0..100
  statusMessage: string;
  activeSceneIndex: number;
  totalScenes: number;
  onSelectScene?: (idx: number) => void;
}

export function LoadingProgress({
  progress,
  statusMessage,
  activeSceneIndex,
  totalScenes,
  onSelectScene,
}: LoadingProgressProps) {
  const clamped = Math.max(0, Math.min(100, progress));

  return (
    <div className="w-full max-w-xl mx-auto space-y-3">
      {/* Scene Stepper Dots */}
      <div className="flex items-center justify-center gap-2" role="tablist" aria-label="Story scenes">
        {Array.from({ length: totalScenes }).map((_, idx) => {
          const active = idx === activeSceneIndex;
          return (
            <button
              key={idx}
              type="button"
              role="tab"
              onClick={() => onSelectScene?.(idx)}
              aria-label={`View story scene ${idx + 1}`}
              aria-selected={active}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                active ? "w-8 bg-[#D9B061]" : "w-2 bg-[#E5E0D5] hover:bg-[#B88A44]"
              }`}
            />
          );
        })}
      </div>

      {/* Champagne Gold Progress Line */}
      <div className="w-full h-1 rounded-full bg-[#E5E0D5] overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-[#B88A44] via-[#D9B061] to-[#202724] transition-all duration-300"
          style={{ width: `${clamped}%` }}
        />
      </div>

      <div className="flex items-center justify-between text-[11px] font-mono text-[#69716D]">
        <span>{statusMessage}</span>
        <span className="text-[#3A3028] font-semibold">{Math.round(clamped)}%</span>
      </div>
    </div>
  );
}
