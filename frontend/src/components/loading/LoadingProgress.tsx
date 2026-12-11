"use client";

export function LoadingProgress({ statusMessage }: { statusMessage: string }) {
  return (
    <div className="w-full max-w-sm mx-auto space-y-2.5 text-center">
      {/* Indeterminate champagne-gold progress line (no fabricated percentage) */}
      <div className="relative w-full h-[2px] rounded-full bg-[#E5E0D5] overflow-hidden">
        <div
          className="absolute inset-y-0 w-1/3 rounded-full bg-gradient-to-r from-transparent via-[#D9B061] to-transparent animate-[pulse_1.6s_ease-in-out_infinite]"
          style={{ left: "33%" }}
        />
      </div>
      <p className="font-mono text-[11px] tracking-wide text-[#69716D]">{statusMessage}</p>
    </div>
  );
}
