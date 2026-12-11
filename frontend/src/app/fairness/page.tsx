"use client";

import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/api";

interface FairnessGroup {
  group: string;
  count: number;
  fpr: number;
  precision: number;
  recall: number;
  auto_approve_rate: number;
  inspect_rate: number;
  escalate_rate: number;
}

interface FairnessData {
  tenure_comparison: FairnessGroup[];
  order_value_comparison: FairnessGroup[];
  language_comparison: FairnessGroup[];
  fairness_warnings: string[];
  methodology: string;
  limitations: string[];
}

interface OfficialFairnessMetric {
  group_a: string;
  group_b: string;
  n_genuine_a: number;
  n_genuine_b: number;
  flagged_a: number;
  flagged_b: number;
  flag_rate_a: number;
  flag_rate_b: number;
  disparity_ratio: number;
  score: number;
}

interface OfficialFairnessSummary {
  validation_score?: {
    components: {
      fairness_score: number;
    };
    fairness: Record<string, OfficialFairnessMetric>;
  };
}

export default function FairnessPage() {
  const [data, setData] = useState<FairnessData | null>(null);
  const [official, setOfficial] = useState<OfficialFairnessSummary | null>(null);

  useEffect(() => {
    apiFetch<FairnessData>("/api/fairness").then(setData).catch(() => {});
    apiFetch<OfficialFairnessSummary>("/api/official/summary").then(setOfficial).catch(() => {});
  }, []);

  const chartData = data
    ? [
        ...data.tenure_comparison,
        ...data.order_value_comparison,
        ...data.language_comparison,
      ].map((g) => ({
        group: g.group,
        fpr_pct: Number((g.fpr * 100).toFixed(2)),
      }))
    : [];

  return (
    <AppShell
      title="RESPONSIBLE AI // FAIRNESS AUDIT"
      subtitle="System-level disparity audit across New Customers (<90d), Low-Value Orders (<₹1,000), and Non-English Text"
    >
      <div className="space-y-6">
        {official?.validation_score?.fairness && (
          <div className="neural-panel rounded-lg p-5 space-y-3 border-l-4 border-l-[#00E5FF]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
                Official RT-02 Chronological Validation Fairness (n=13,025 genuine rows)
              </h2>
              <span className="font-mono text-xs px-2.5 py-1 rounded bg-[#20C997]/15 text-[#20C997] border border-[#20C997]/35">
                Fairness Score: {official.validation_score.components.fairness_score.toFixed(4)}
              </span>
            </div>
            <div className="grid md:grid-cols-3 gap-4 text-xs">
              {Object.entries(official.validation_score.fairness).map(([k, v]) => (
                <div key={k} className="p-3.5 rounded bg-[#090D18] border border-[#00E5FF]/20 space-y-1.5">
                  <div className="font-mono text-[11px] text-[#00E5FF] uppercase">{k.replace(/_/g, " ")}</div>
                  <div className="text-[#F8FAFC]">
                    {v.group_a}: <strong>{(v.flag_rate_a * 100).toFixed(2)}%</strong> ({v.flagged_a}/{v.n_genuine_a})
                  </div>
                  <div className="text-[#94A3B8]">
                    {v.group_b}: <strong className="text-[#F8FAFC]">{(v.flag_rate_b * 100).toFixed(2)}%</strong> ({v.flagged_b}/{v.n_genuine_b})
                  </div>
                  <div className="font-mono text-[11px] text-[#20C997]">
                    Disparity: {v.disparity_ratio}x · Pair Score: {v.score}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!data ? (
          <div className="h-48 rounded-lg bg-[#111B2C] border border-[#00E5FF]/15 animate-pulse" />
        ) : (
          <>
            <div className="neural-panel rounded-lg p-5 space-y-2.5">
              <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
                Fairness Audit Status (Local Synthetic Split)
              </h2>
              {data.fairness_warnings.map((w, i) => {
                const isWarn = w.toLowerCase().includes("insufficient") || w.toLowerCase().includes("disparity");
                return (
                  <div
                    key={i}
                    className={`flex items-start gap-2 text-xs rounded p-3 border ${
                      isWarn
                        ? "text-[#F8FAFC] bg-[#F5B942]/10 border-[#F5B942]/35"
                        : "text-[#F8FAFC] bg-[#20C997]/10 border-[#20C997]/35"
                    }`}
                  >
                    {isWarn ? (
                      <AlertCircle className="h-4 w-4 text-[#F5B942] shrink-0 mt-0.5" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 text-[#20C997] shrink-0 mt-0.5" />
                    )}
                    <span>{w}</span>
                  </div>
                );
              })}
              <p className="text-xs text-[#94A3B8] pt-1">{data.methodology}</p>
            </div>

            <div className="neural-panel rounded-lg p-5">
              <h2 className="font-display text-lg font-semibold text-[#F8FAFC] mb-4">
                Group-Wise False-Positive Rate (%) — Lower Is Fairer
              </h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                    <XAxis dataKey="group" tick={{ fontSize: 10, fill: "#94A3B8" }} />
                    <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} unit="%" />
                    <Tooltip contentStyle={{ backgroundColor: "#090D18", borderColor: "#00E5FF", color: "#F8FAFC", fontSize: 12 }} />
                    <Bar dataKey="fpr_pct" fill="#00E5FF" name="False-Positive Rate (%)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              <GroupCard title="1. Customer Tenure" groups={data.tenure_comparison} />
              <GroupCard title="2. Order Value" groups={data.order_value_comparison} />
              <GroupCard title="3. Customer Language" groups={data.language_comparison} />
            </div>

            <div className="rounded-lg border border-[#F5B942]/35 bg-[#F5B942]/10 p-4 text-xs text-[#F8FAFC] space-y-1.5">
              <div className="font-semibold flex items-center gap-1.5 text-[#F5B942]">
                <AlertCircle className="h-4 w-4" />
                Fairness Evaluation Limitations
              </div>
              <ul className="list-disc pl-5 space-y-0.5 text-[#94A3B8]">
                {data.limitations.map((l, i) => (
                  <li key={i}>{l}</li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}

function GroupCard({ title, groups }: { title: string; groups: FairnessGroup[] }) {
  return (
    <div className="neural-panel rounded-lg p-5 space-y-3">
      <h3 className="font-display text-base font-semibold text-[#F8FAFC]">{title}</h3>
      <div className="space-y-3">
        {groups.map((g) => (
          <div key={g.group} className="p-3 rounded bg-[#090D18] border border-[#00E5FF]/15 text-xs space-y-1.5">
            <div className="flex justify-between font-semibold text-[#F8FAFC]">
              <span>{g.group}</span>
              <span className="font-mono text-[#00E5FF]">n={g.count}</span>
            </div>
            <div className="grid grid-cols-3 gap-2 font-mono text-[11px] text-[#94A3B8]">
              <div>FPR: <strong className="text-[#F8FAFC]">{(g.fpr * 100).toFixed(2)}%</strong></div>
              <div>Prec: <strong className="text-[#F8FAFC]">{(g.precision * 100).toFixed(1)}%</strong></div>
              <div>Rec: <strong className="text-[#F8FAFC]">{(g.recall * 100).toFixed(1)}%</strong></div>
            </div>
            <div className="text-[11px] text-[#94A3B8]">
              Auto-Approve: {(g.auto_approve_rate * 100).toFixed(1)}% · Inspect: {(g.inspect_rate * 100).toFixed(1)}%
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
