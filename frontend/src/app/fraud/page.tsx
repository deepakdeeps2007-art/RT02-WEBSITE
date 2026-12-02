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
      title="Fraud Pattern Intelligence"
      subtitle="Evidence-based suspicious pattern clusters, repeated explanations, and specialist alert queue"
    >
      <div className="space-y-6">
        {!data ? (
          <div className="h-48 rounded-lg bg-white border border-[#DCE5E1] animate-pulse" />
        ) : (
          <>
            <div className="grid lg:grid-cols-2 gap-6">
              <div className="bg-white border border-[#DCE5E1] rounded-lg p-5 space-y-3">
                <h2 className="font-serif text-xl font-semibold text-[#202724]">Repeated Identical Explanations</h2>
                <p className="text-xs text-[#68736F]">
                  Identical text strings appearing across multiple submissions (signal only—not proof of fraud).
                </p>
                <div className="space-y-2">
                  {data.repeated_templates.map((t, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-3 p-2.5 rounded bg-[#F1F6F4] border border-[#DCE5E1] text-xs">
                      <span className="text-[#202724] truncate">&ldquo;{t.reason_text}&rdquo;</span>
                      <span className="shrink-0 font-semibold text-[#B0883D] bg-white px-2 py-0.5 rounded border border-[#DCE5E1]">
                        {t.occurrences}x
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-[#DCE5E1] rounded-lg p-5 space-y-3">
                <h2 className="font-serif text-xl font-semibold text-[#202724]">Product-Category Risk Patterns</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-[#F1F6F4] border-b border-[#DCE5E1] text-[#68736F]">
                      <tr>
                        <th className="py-2 px-3">Category</th>
                        <th className="py-2 px-3">Total</th>
                        <th className="py-2 px-3">Inspect</th>
                        <th className="py-2 px-3">Escalated</th>
                        <th className="py-2 px-3">Escalation Rate</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DCE5E1]/70">
                      {data.category_risk_patterns.map((c) => (
                        <tr key={c.category}>
                          <td className="py-2.5 px-3 font-medium text-[#202724]">{c.category}</td>
                          <td className="py-2.5 px-3 text-[#68736F]">{c.total}</td>
                          <td className="py-2.5 px-3 text-[#C58A32] font-semibold">{c.inspect}</td>
                          <td className="py-2.5 px-3 text-[#C65353] font-semibold">{c.escalated}</td>
                          <td className="py-2.5 px-3 font-semibold text-[#202724]">{c.escalation_rate_pct}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="bg-white border border-[#DCE5E1] rounded-lg overflow-hidden">
              <div className="p-4 border-b border-[#DCE5E1] flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-[#C65353]" />
                <h2 className="font-serif text-xl font-semibold text-[#202724]">Human Review &amp; Alert Queue</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-[#F1F6F4] border-b border-[#DCE5E1] text-[#68736F] uppercase">
                    <tr>
                      <th className="py-2.5 px-4">Return ID</th>
                      <th className="py-2.5 px-4">Risk Level</th>
                      <th className="py-2.5 px-4">Triggered Signals</th>
                      <th className="py-2.5 px-4">Recommended Action</th>
                      <th className="py-2.5 px-4">Decision</th>
                      <th className="py-2.5 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCE5E1]/70">
                    {data.alert_queue.map((a) => (
                      <tr key={a.request_code} className="hover:bg-[#D9B061]/10">
                        <td className="py-2.5 px-4 font-semibold text-[#B0883D]">
                          <Link href={`/returns/${a.request_code}`} className="hover:underline">
                            {a.request_code}
                          </Link>
                        </td>
                        <td className="py-2.5 px-4">
                          <span className={`font-semibold ${a.risk_level === "High" ? "text-[#C65353]" : "text-[#C58A32]"}`}>
                            {a.risk_level} ({a.risk_score.toFixed(1)})
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-[#68736F] max-w-md">{a.triggered_signals.join("; ")}</td>
                        <td className="py-2.5 px-4 text-[#202724]">{a.recommended_action}</td>
                        <td className="py-2.5 px-4"><DecisionBadge decision={a.decision} /></td>
                        <td className="py-2.5 px-4 text-[#68736F]">{a.review_status}</td>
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
