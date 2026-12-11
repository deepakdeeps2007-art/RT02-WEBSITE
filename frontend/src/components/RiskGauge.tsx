"use client";

export function RiskGauge({
  probability,
  decision,
}: {
  probability: number; // 0..1
  decision: string;
}) {
  const pct = Math.max(0, Math.min(100, probability * 100));
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  const norm = decision.toUpperCase().replace(/_/g, "-");
  const strokeColor =
    norm === "ESCALATE"
      ? "#C34D4D"
      : norm === "INSPECT"
        ? "#C18A35"
        : "#278768";

  return (
    <div className="flex flex-col items-center justify-center p-5 rounded-xl bg-[#F8F8F4] border border-[#E7E2D8]">
      <div className="relative w-36 h-36 flex items-center justify-center">
        <svg className="w-36 h-36 -rotate-90" viewBox="0 0 128 128" aria-label="Calibrated abuse probability gauge">
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke="#E7E2D8"
            strokeWidth="10"
          />
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: "stroke-dashoffset 0.5s ease" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-mono text-2xl font-bold tabular-nums text-[#171717]">
            {pct.toFixed(1)}%
          </span>
          <span className="font-mono text-[10px] tracking-wider uppercase text-[#69716D]">
            P(abusive)
          </span>
        </div>
      </div>
      <p className="mt-2.5 text-[11px] text-center text-[#69716D] leading-snug max-w-[230px]">
        Calibrated probability estimate, not proof of abuse. Routed via 10:1 cost policy.
      </p>
    </div>
  );
}
