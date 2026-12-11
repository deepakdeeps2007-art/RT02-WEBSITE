"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { DecisionBadge } from "@/components/DecisionBadge";
import { apiFetch } from "@/lib/api";

const RiskConstellation3D = dynamic(
  () => import("@/components/three/RiskConstellation3D").then((m) => m.RiskConstellation3D),
  { ssr: false }
);

interface FraudPatternsData {
  repeated_templates: { reason_text: string; occurrences: number }[];
  category_risk_patterns: {
    category: string;
    total: number;
    escalated: number;
    inspect: number;
    escalation_rate_pct: number;
  }[];
  alert_queue: {
    request_code: string;
    risk_level: string;
    risk_score: number;
    triggered_signals: string[];
    reason: string;
    recommended_action: string;
    review_status: string;
    decision: string;
  }[];
}

export default function FraudPatternsPage() {
  const [data, setData] = useState<FraudPatternsData | null>(null);

  useEffect(() => {
    apiFetch<FraudPatternsData>("/api/fraud-patterns").then(setData).catch(() => {});
  }, []);

  const topCategory = data?.category_risk_patterns?.[0]?.category || "N/A";
  const topTemplate = data?.repeated_templates?.[0]?.reason_text || "";

  return (
    <AppShell
      title="RISK INTELLIGENCE // 3D CONSTELLATION"
      subtitle="Evidence-based risk signals, repeated explanation clusters, and specialist queue (estimates only, not proof of guilt)"
    >
      <div className="space-y-6">
        {!data ? (
          <div className="h-48 rounded-lg bg-[#130D20] border border-[#FF2BD6]/20 animate-pulse" />
        ) : (
          <>
            <RiskConstellation3D
              templateCount={data.repeated_templates.length}
              categoryCount={data.category_risk_patterns.length}
              alertCount={data.alert_queue.length}
              topCategory={topCategory}
              topTemplate={topTemplate}
            />

            <div className="grid lg:grid-cols-2 gap-6">
              <div className="neural-panel rounded-lg p-5 space-y-3">
                <h2 className="font-display text-lg font-semibold text-[#F8F5FF]">Repeated Identical Explanations</h2>
                <p className="text-xs text-[#B7A9C8]">
                  Identical text strings appearing across multiple submissions (signal only—not proof of fraud).
                </p>
                <div className="space-y-2">
                  {data.repeated_templates.map((t, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-3 p-2.5 rounded bg-[#090611] border border-[#B026FF]/25 text-xs">
                      <span className="text-[#F8F5FF] truncate">&ldquo;{t.reason_text}&rdquo;</span>
                      <span className="shrink-0 font-mono font-semibold text-[#FF2BD6] bg-[#130D20] px-2 py-0.5 rounded border border-[#FF2BD6]/40">
                        {t.occurrences}x
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="neural-panel rounded-lg p-5 space-y-3">
                <h2 className="font-display text-lg font-semibold text-[#F8F5FF]">Category-Level Risk Distribution</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-[#090611] border-b border-[#FF2BD6]/20 text-[#B7A9C8] uppercase font-mono text-[10px]">
                      <tr>
                        <th className="py-2 px-3">Category</th>
                        <th className="py-2 px-3">Total</th>
                        <th className="py-2 px-3">Inspect</th>
                        <th className="py-2 px-3">Escalate</th>
                        <th className="py-2 px-3">Esc. Rate</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {data.category_risk_patterns.map((c) => (
                        <tr key={c.category}>
                          <td className="py-2.5 px-3 font-medium text-[#F8F5FF]">{c.category}</td>
                          <td className="py-2.5 px-3 font-mono text-[#B7A9C8]">{c.total}</td>
                          <td className="py-2.5 px-3 font-mono text-[#FFB547] font-medium">{c.inspect}</td>
                          <td className="py-2.5 px-3 font-mono text-[#FF426D] font-medium">{c.escalated}</td>
                          <td className="py-2.5 px-3 font-mono font-semibold text-[#F8F5FF]">{c.escalation_rate_pct}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="neural-panel rounded-lg p-5 space-y-3">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-[#FF426D]" />
                <h2 className="font-display text-lg font-semibold text-[#F8F5FF]">Prioritized Investigation Queue</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-[#090611] border-b border-[#FF2BD6]/20 text-[#B7A9C8] uppercase font-mono text-[10px]">
                    <tr>
                      <th className="py-2.5 px-3">Return ID</th>
                      <th className="py-2.5 px-3">Risk</th>
                      <th className="py-2.5 px-3">Triggered Signals</th>
                      <th className="py-2.5 px-3">Recommended Action</th>
                      <th className="py-2.5 px-3">Decision</th>
                      <th className="py-2.5 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {data.alert_queue.map((a) => (
                      <tr key={a.request_code} className="hover:bg-[#1B122B]/80">
                        <td className="py-2.5 px-3 font-mono font-semibold">
                          <Link href={`/returns/${a.request_code}`} className="text-[#FF2BD6] hover:underline">
                            {a.request_code}
                          </Link>
                        </td>
                        <td className="py-2.5 px-3 font-mono font-semibold text-[#F8F5FF]">{a.risk_score.toFixed(1)}</td>
                        <td className="py-2.5 px-3 text-[#B7A9C8] max-w-xs truncate">
                          {a.triggered_signals.join(" · ") || "Elevated composite probability"}
                        </td>
                        <td className="py-2.5 px-3 text-[#B7A9C8] max-w-xs truncate">{a.recommended_action}</td>
                        <td className="py-2.5 px-3"><DecisionBadge decision={a.decision} /></td>
                        <td className="py-2.5 px-3 font-mono text-[#766B87]">{a.review_status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
