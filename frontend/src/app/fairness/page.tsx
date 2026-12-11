"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/api";
import type { FairnessStationData } from "@/components/three/FairnessLab3D";

const FairnessLab3D = dynamic(
  () => import("@/components/three/FairnessLab3D").then((m) => m.FairnessLab3D),
  { ssr: false }
);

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

  const stations: FairnessStationData[] = official?.validation_score?.fairness
    ? Object.entries(official.validation_score.fairness).map(([k, v]) => ({
        id: k,
        title: k.replace(/_/g, " ").replace("customer", "").trim(),
        groupA: v.group_a,
        rateA: v.flag_rate_a,
        countA: `${v.flagged_a}/${v.n_genuine_a} genuine flagged`,
        groupB: v.group_b,
        rateB: v.flag_rate_b,
        countB: `${v.flagged_b}/${v.n_genuine_b} genuine flagged`,
        disparityRatio: v.disparity_ratio,
        score: v.score,
      }))
    : [];

  return (
    <AppShell
      title="RESPONSIBLE AI // HOLOGRAPHIC FAIRNESS LAB"
      subtitle="3D group-parity laboratory across New Customers (<90d), Low-Value Orders (<₹1,000), and Non-English Text"
    >
      <div className="space-y-6">
        {stations.length > 0 && <FairnessLab3D stations={stations} />}

        {official?.validation_score?.fairness && (
          <div className="neural-panel rounded-lg p-5 space-y-3 border-l-4 border-l-[#FF2BD6]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-[#F8F5FF]">
                Official RT-02 Chronological Validation Fairness (n=13,025 genuine rows)
              </h2>
              <span className="font-mono text-xs px-2.5 py-1 rounded bg-[#32E6A1]/15 text-[#32E6A1] border border-[#32E6A1]/40">
                Fairness Score: {official.validation_score.components.fairness_score.toFixed(4)}
              </span>
            </div>
            <div className="grid md:grid-cols-3 gap-4 text-xs">
              {Object.entries(official.validation_score.fairness).map(([k, v]) => (
                <div key={k} className="p-3.5 rounded bg-[#090611] border border-[#B026FF]/25 space-y-1.5">
                  <div className="font-mono text-[11px] text-[#FF2BD6] uppercase">{k.replace(/_/g, " ")}</div>
                  <div className="text-[#F8F5FF]">
                    {v.group_a}: <strong>{(v.flag_rate_a * 100).toFixed(2)}%</strong> ({v.flagged_a}/{v.n_genuine_a})
                  </div>
                  <div className="text-[#B7A9C8]">
                    {v.group_b}: <strong className="text-[#F8F5FF]">{(v.flag_rate_b * 100).toFixed(2)}%</strong> ({v.flagged_b}/{v.n_genuine_b})
                  </div>
                  <div className="font-mono text-[11px] text-[#32E6A1]">
                    Disparity Ratio: {v.disparity_ratio.toFixed(3)} · Score: {v.score.toFixed(4)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!data ? (
          <div className="h-48 rounded-lg bg-[#130D20] border border-[#FF2BD6]/20 animate-pulse" />
        ) : (
          <>
            <div className="neural-panel rounded-lg p-5 space-y-3">
              <h2 className="font-display text-lg font-semibold text-[#F8F5FF]">Evaluation Methodology (Local Held-Out Split)</h2>
              <p className="text-xs text-[#B7A9C8] leading-relaxed">{data.methodology}</p>
              <div className="flex flex-wrap gap-2">
                {data.fairness_warnings.map((w, i) => (
                  <div key={i} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#FFB547]/15 border border-[#FFB547]/40 text-xs text-[#FFB547]">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              <GroupCard title="1. Customer Tenure" groups={data.tenure_comparison} />
              <GroupCard title="2. Order Value" groups={data.order_value_comparison} />
              <GroupCard title="3. Complaint Language" groups={data.language_comparison} />
            </div>

            <div className="neural-panel rounded-lg p-5">
              <h2 className="font-display text-lg font-semibold text-[#F8F5FF] mb-4">
                Group-Wise False Positive Rate (%) — Wrong Block Monitor
              </h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,43,214,0.14)" />
                    <XAxis dataKey="group" tick={{ fontSize: 10, fill: "#B7A9C8" }} />
                    <YAxis tick={{ fontSize: 11, fill: "#B7A9C8" }} domain={[0, 10]} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#090611",
                        border: "1px solid rgba(255,43,214,0.45)",
                        borderRadius: "8px",
                        color: "#F8F5FF",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="fpr_pct" fill="#FF2BD6" radius={[4, 4, 0, 0]} name="False Positive Rate (%)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="neural-panel rounded-lg p-5 space-y-2">
              <h3 className="font-display text-base font-semibold text-[#F8F5FF]">Model Limitations &amp; Safeguards</h3>
              <ul className="space-y-1.5 text-xs text-[#B7A9C8]">
                {data.limitations.map((lim, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#32E6A1] mt-0.5 shrink-0" />
                    <span>{lim}</span>
                  </li>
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
      <h3 className="font-display text-base font-semibold text-[#F8F5FF]">{title}</h3>
      <div className="space-y-2.5">
        {groups.map((g) => (
          <div key={g.group} className="p-3 rounded-lg bg-[#090611] border border-[#B026FF]/25 text-xs space-y-1.5">
            <div className="flex justify-between font-semibold text-[#F8F5FF]">
              <span>{g.group}</span>
              <span className="font-mono text-[#766B87]">n={g.count}</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-[11px] font-mono">
              <div>FPR: <strong className="text-[#32E6A1]">{(g.fpr * 100).toFixed(1)}%</strong></div>
              <div>Prec: <strong className="text-[#F8F5FF]">{(g.precision * 100).toFixed(0)}%</strong></div>
              <div>Rec: <strong className="text-[#FF2BD6]">{(g.recall * 100).toFixed(0)}%</strong></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
