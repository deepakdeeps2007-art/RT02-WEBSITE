"use client";

export function RiskGauge({ probability, decision }: { probability: number; decision: string }) {
  const pct = Math.max(0, Math.min(100, probability * 100));
  const r = 46;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;

  const color =
    decision.toUpperCase() === "ESCALATE"
      ? "#F05268"
      : decision.toUpperCase() === "INSPECT"
      ? "#F5B942"
      : "#20C997";

  return (
    <div className="flex flex-col items-center justify-center p-4 rounded-lg bg-[#090D18] border border-[#00E5FF]/20">
      <div className="relative h-28 w-28 flex items-center justify-center">
        <svg className="h-28 w-28 -rotate-90" viewBox="0 0 112 112" aria-label={`Abuse probability ${pct.toFixed(1)}%`}>
          <circle cx="56" cy="56" r={r} fill="none" stroke="#172238" strokeWidth="8" />
          <circle
            cx="56"
            cy="56"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            style={{ transition: "stroke-dashoffset 0.6s ease" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-lg font-bold text-[#F8FAFC]">{pct.toFixed(1)}%</span>
          <span className="font-mono text-[9px] uppercase tracking-wider text-[#94A3B8]">P(abusive)</span>
        </div>
      </div>
      <p className="mt-2 text-[10px] text-center text-[#94A3B8]">
        Calibrated estimate, not proof of abuse.
      </p>
    </div>
  );
}
