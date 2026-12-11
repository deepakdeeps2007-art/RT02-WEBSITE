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
      ? "#FF426D"
      : norm === "INSPECT"
        ? "#FFB547"
        : "#32E6A1";

  return (
    <div className="flex flex-col items-center justify-center p-4 rounded-xl bg-[#090611] border border-[#FF2BD6]/25">
      <div className="relative w-36 h-36 flex items-center justify-center">
        <svg className="w-36 h-36 -rotate-90" viewBox="0 0 128 128" aria-label="Calibrated abuse probability gauge">
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke="#1B122B"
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
          <span className="font-mono text-2xl font-bold tabular-nums text-[#F8F5FF]">
            {pct.toFixed(1)}%
          </span>
          <span className="font-mono text-[10px] tracking-wider uppercase text-[#B7A9C8]">
            P(abusive)
          </span>
        </div>
      </div>
      <p className="mt-2 text-[11px] text-center text-[#766B87] leading-snug max-w-[230px]">
        Calibrated probability estimate, not proof of abuse. Routed via 10:1 cost policy.
      </p>
    </div>
  );
}
