"use client";

export function LoadingSkeleton({
  rows = 4,
  variant = "cards",
}: {
  rows?: number;
  variant?: "cards" | "table" | "chart";
}) {
  if (variant === "table") {
    return (
      <div className="luxury-panel rounded-xl p-5 space-y-3" aria-busy="true" aria-label="Loading table data">
        <div className="h-4 w-48 rounded bg-[#E5E0D5]/70 animate-pulse" />
        <div className="space-y-2">
          {Array.from({ length: rows }).map((_, i) => (
            <div key={i} className="h-10 rounded bg-[#F8F6F0] border border-[#E5E0D5] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (variant === "chart") {
    return (
      <div className="luxury-panel rounded-xl p-5 space-y-4" aria-busy="true" aria-label="Loading chart data">
        <div className="h-4 w-40 rounded bg-[#E5E0D5]/70 animate-pulse" />
        <div className="h-56 rounded-lg bg-[#F8F6F0] border border-[#E5E0D5] animate-pulse" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-busy="true" aria-label="Loading metrics">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-24 rounded-lg bg-[#FFFFFF] border border-[#E5E0D5] p-4 space-y-2 animate-pulse">
          <div className="h-3 w-24 rounded bg-[#E5E0D5]/80" />
          <div className="h-6 w-16 rounded bg-[#F8F6F0]" />
        </div>
      ))}
    </div>
  );
}
