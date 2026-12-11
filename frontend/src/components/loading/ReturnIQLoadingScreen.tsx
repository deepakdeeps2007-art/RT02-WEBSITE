"use client";

import dynamic from "next/dynamic";
import { ReturnIQBrandMark } from "@/components/AppShell";
import { LoadingProgress } from "./LoadingProgress";

const IntelligenceCore3D = dynamic(
  () => import("./IntelligenceCore3D").then((m) => m.IntelligenceCore3D),
  {
    ssr: false,
    loading: () => <div className="w-full h-[260px] sm:h-[320px]" aria-hidden="true" />,
  }
);

interface ReturnIQLoadingScreenProps {
  variant?: "fullscreen" | "compact";
  statusMessage?: string;
  settling?: boolean;
  onDismiss?: () => void;
}

export function ReturnIQLoadingScreen({
  variant = "fullscreen",
  statusMessage = "Preparing your intelligence workspace.",
  settling = false,
  onDismiss,
}: ReturnIQLoadingScreenProps) {
  if (variant === "compact") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="min-h-[55vh] flex flex-col items-center justify-center px-4 py-12 bg-[#F1F6F4]"
      >
        <div className="max-w-xs w-full text-center space-y-4">
          <ReturnIQBrandMark className="h-9 w-9 mx-auto" />
          <div className="font-serif text-xl font-semibold tracking-wide text-[#202724]">
            RETURNIQ
          </div>
          <LoadingProgress statusMessage={statusMessage} />
        </div>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed inset-0 z-50 bg-gradient-to-b from-[#F1F6F4] to-[#F8F6F0] flex flex-col justify-between px-6 py-10 transition-opacity duration-500 ${
        settling ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* TOP: Refined Brand Wordmark + Delicate Gold Neural Symbol */}
      <div className="max-w-3xl w-full mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3 mx-auto sm:mx-0">
          <ReturnIQBrandMark className="h-8 w-8" />
          <span className="font-serif text-2xl font-semibold tracking-[0.14em] text-[#202724]">
            RETURNIQ
          </span>
        </div>

        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="hidden sm:inline-flex font-mono text-[11px] uppercase tracking-wider text-[#B4A58F] hover:text-[#202724] transition-colors cursor-pointer"
          >
            Skip
          </button>
        )}
      </div>

      {/* CENTRE: 3D Intelligence Core Sculpture */}
      <div className="max-w-lg w-full mx-auto my-auto">
        <IntelligenceCore3D settling={settling} />
      </div>

      {/* BOTTOM: Minimal Tagline + Indeterminate Champagne Gold Progress */}
      <div className="max-w-md w-full mx-auto space-y-4 text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#202724] font-medium">
          INTELLIGENCE BEHIND EVERY RETURN.
        </p>
        <LoadingProgress statusMessage={statusMessage} />
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="sm:hidden font-mono text-[11px] uppercase tracking-wider text-[#B4A58F] hover:text-[#202724]"
          >
            Continue
          </button>
        )}
      </div>
    </div>
  );
}
