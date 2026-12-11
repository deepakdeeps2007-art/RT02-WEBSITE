"use client";

export function SceneCaption({
  sceneNumber,
  totalScenes,
  caption,
  subtitle,
}: {
  sceneNumber: number;
  totalScenes: number;
  caption: string;
  subtitle: string;
}) {
  return (
    <div className="space-y-1 text-center sm:text-left">
      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
        <span className="font-mono text-[10px] uppercase tracking-widest px-2 py-0.5 rounded bg-[#202724] text-[#D9B061] font-semibold">
          0{sceneNumber} / 0{totalScenes}
        </span>
        <span className="font-mono text-xs uppercase tracking-wider font-semibold text-[#3A3028]">
          {caption}
        </span>
      </div>
      <p className="text-xs text-[#69716D]">{subtitle}</p>
    </div>
  );
}
