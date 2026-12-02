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

export default function FairnessPage() {
  const [data, setData] = useState<FairnessData | null>(null);

  useEffect(() => {
    apiFetch<FairnessData>("/api/fairness").then(setData).catch(() => {});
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
      title="Customer Fairness Monitoring"
      subtitle="Auditing false-positive disparity across New Customers, Low-Value Orders, and Non-English Text"
    >
      <div className="space-y-6">
        {!data ? (
          <div className="h-48 rounded-lg bg-white border border-[#DCE5E1] animate-pulse" />
        ) : (
          <>
            <div className="bg-white border border-[#DCE5E1] rounded-lg p-5 space-y-2.5">
              <h2 className="font-serif text-xl font-semibold text-[#202724]">
                Fairness Audit Status (Held-Out Synthetic Test Split)
              </h2>
              {data.fairness_warnings.map((w, i) => {
                const isWarn = w.toLowerCase().includes("insufficient") || w.toLowerCase().includes("disparity");
                return (
                  <div
                    key={i}
                    className={`flex items-start gap-2 text-xs rounded p-3 border ${
                      isWarn
                        ? "text-[#202724] bg-[#C58A32]/10 border-[#C58A32]/35"
                        : "text-[#202724] bg-[#25845A]/10 border-[#25845A]/30"
                    }`}
                  >
                    {isWarn ? (
                      <AlertCircle className="h-4 w-4 text-[#C58A32] shrink-0 mt-0.5" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 text-[#25845A] shrink-0 mt-0.5" />
                    )}
                    <span>{w}</span>
                  </div>
                );
              })}
              <p className="text-xs text-[#68736F] pt-1">{data.methodology}</p>
            </div>

            <div className="bg-white border border-[#DCE5E1] rounded-lg p-5">
              <h2 className="font-serif text-xl font-semibold text-[#202724] mb-4">
                Group-Wise False-Positive Rate (%) — Lower Is Fairer
              </h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#DCE5E1" />
                    <XAxis dataKey="group" tick={{ fontSize: 10, fill: "#68736F" }} />
                    <YAxis tick={{ fontSize: 11, fill: "#68736F" }} unit="%" />
                    <Tooltip />
                    <Bar dataKey="fpr_pct" fill="#D9B061" name="False-Positive Rate (%)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              <GroupCard title="1. Customer Tenure" groups={data.tenure_comparison} />
              <GroupCard title="2. Order Value" groups={data.order_value_comparison} />
              <GroupCard title="3. Customer Language" groups={data.language_comparison} />
            </div>

            <div className="bg-[#C58A32]/10 border border-[#C58A32]/35 rounded-lg p-4 text-xs text-[#202724] space-y-1.5">
              <div className="font-semibold flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4 text-[#C58A32]" />
                Model &amp; Fairness Evaluation Limitations
              </div>
              <ul className="list-disc pl-5 space-y-0.5 text-[#68736F]">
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
    <div className="bg-white border border-[#DCE5E1] rounded-lg p-5 space-y-3">
      <h3 className="font-serif text-lg font-semibold text-[#202724]">{title}</h3>
      <div className="space-y-3">
        {groups.map((g) => (
          <div key={g.group} className="p-3 rounded bg-[#F1F6F4] border border-[#DCE5E1] text-xs space-y-1.5">
            <div className="flex justify-between font-semibold text-[#202724]">
              <span>{g.group}</span>
              <span>n={g.count}</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-[11px] text-[#68736F]">
              <div>FPR: <strong className="text-[#202724]">{(g.fpr * 100).toFixed(2)}%</strong></div>
              <div>Prec: <strong className="text-[#202724]">{(g.precision * 100).toFixed(1)}%</strong></div>
              <div>Rec: <strong className="text-[#202724]">{(g.recall * 100).toFixed(1)}%</strong></div>
            </div>
            <div className="text-[11px] text-[#68736F]">
              Auto-Approve: {(g.auto_approve_rate * 100).toFixed(1)}% · Inspect: {(g.inspect_rate * 100).toFixed(1)}%
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
