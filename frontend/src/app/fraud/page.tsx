"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { DecisionBadge } from "@/components/DecisionBadge";
import { apiFetch } from "@/lib/api";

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

  return (
    <AppShell
      title="RISK INTELLIGENCE // PATTERN MONITOR"
      subtitle="Evidence-based risk signals, repeated explanation clusters, and specialist queue (estimates only, not proof of guilt)"
    >
      <div className="space-y-6">
        {!data ? (
          <div className="h-48 rounded-lg bg-[#111B2C] border border-[#00E5FF]/15 animate-pulse" />
        ) : (
          <>
            <div className="grid lg:grid-cols-2 gap-6">
              <div className="neural-panel rounded-lg p-5 space-y-3">
                <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">Repeated Identical Explanations</h2>
                <p className="text-xs text-[#94A3B8]">
                  Identical text strings appearing across multiple submissions (signal only—not proof of fraud).
                </p>
                <div className="space-y-2">
                  {data.repeated_templates.map((t, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-3 p-2.5 rounded bg-[#090D18] border border-[#00E5FF]/15 text-xs">
                      <span className="text-[#F8FAFC] truncate">&ldquo;{t.reason_text}&rdquo;</span>
                      <span className="shrink-0 font-mono font-semibold text-[#00E5FF] bg-[#111B2C] px-2 py-0.5 rounded border border-[#00E5FF]/30">
                        {t.occurrences}x
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="neural-panel rounded-lg p-5 space-y-3">
                <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">Category Risk Distribution</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-[#090D18] border-b border-[#00E5FF]/20 text-[#94A3B8] font-mono">
                      <tr>
                        <th className="py-2 px-3">Category</th>
                        <th className="py-2 px-3">Total</th>
                        <th className="py-2 px-3">Inspect</th>
                        <th className="py-2 px-3">Escalated</th>
                        <th className="py-2 px-3">Rate</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#00E5FF]/10">
                      {data.category_risk_patterns.map((c) => (
                        <tr key={c.category}>
                          <td className="py-2.5 px-3 font-medium text-[#F8FAFC]">{c.category}</td>
                          <td className="py-2.5 px-3 font-mono text-[#94A3B8]">{c.total}</td>
                          <td className="py-2.5 px-3 font-mono text-[#F5B942] font-semibold">{c.inspect}</td>
                          <td className="py-2.5 px-3 font-mono text-[#F05268] font-semibold">{c.escalated}</td>
                          <td className="py-2.5 px-3 font-mono font-semibold text-[#00E5FF]">{c.escalation_rate_pct}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="neural-panel rounded-lg overflow-hidden">
              <div className="p-4 border-b border-[#00E5FF]/15 flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-[#F05268]" />
                <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">Prioritized Investigation Queue</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-[#090D18] border-b border-[#00E5FF]/20 text-[#94A3B8] font-mono uppercase">
                    <tr>
                      <th className="py-2.5 px-4">Return ID</th>
                      <th className="py-2.5 px-4">Risk Level</th>
                      <th className="py-2.5 px-4">Triggered Signals</th>
                      <th className="py-2.5 px-4">Recommended Action</th>
                      <th className="py-2.5 px-4">Decision</th>
                      <th className="py-2.5 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#00E5FF]/10">
                    {data.alert_queue.map((a) => (
                      <tr key={a.request_code} className="hover:bg-[#172238]/70">
                        <td className="py-2.5 px-4 font-mono font-semibold text-[#00E5FF]">
                          <Link href={`/returns/${a.request_code}`} className="hover:underline">
                            {a.request_code}
                          </Link>
                        </td>
                        <td className="py-2.5 px-4 font-mono">
                          <span className={`font-semibold ${a.risk_level === "High" ? "text-[#F05268]" : "text-[#F5B942]"}`}>
                            {a.risk_level} ({a.risk_score.toFixed(1)})
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-[#94A3B8] max-w-md">{a.triggered_signals.join("; ")}</td>
                        <td className="py-2.5 px-4 text-[#F8FAFC]">{a.recommended_action}</td>
                        <td className="py-2.5 px-4"><DecisionBadge decision={a.decision} /></td>
                        <td className="py-2.5 px-4 text-[#94A3B8]">{a.review_status}</td>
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
