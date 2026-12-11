"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { RotateCcw, ShieldCheck, Sliders } from "lucide-react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/api";
import type { EvalStation } from "@/components/three/MetricChamber3D";

const MetricChamber3D = dynamic(
  () => import("@/components/three/MetricChamber3D").then((m) => m.MetricChamber3D),
  { ssr: false }
);

interface OfficialSummary {
  official_dataset?: {
    train_rows: number;
    test_rows: number;
    products: number;
    size_charts: number;
    customers: number;
    train_period: string;
    test_period: string;
    validation_period: string;
  };
  official_model_version?: string;
  validation_score?: {
    primary_score: number;
    components: {
      savings: number;
      fairness_score: number;
    };
    calibration_of_confidence_as_P_abusive: {
      average_precision: number;
      brier: number;
      ece_10_bins: number;
    };
  };
}

interface EvaluationResponse {
  metrics: {
    sample_count: number;
    cost_ratio: string;
    precision_abusive: number;
    recall_abusive: number;
    recall_with_inspect: number;
    f1_abusive: number;
    macro_f1: number;
    roc_auc: number;
    pr_auc: number;
    fpr: number;
    fnr: number;
    genuine_misclassification_rate: number;
    raw_accuracy: number;
    cost_weighted_accuracy: number;
    total_cost: number;
    brier_score: number;
    confusion_matrix: {
      true_positive_escalate: number;
      false_positive_wrong_block: number;
      false_negative_missed_fraud: number;
      true_negative_auto_approve: number;
      inspect_abusive: number;
      inspect_genuine: number;
    };
    decision_distribution: Record<string, number>;
    calibration_bins: {
      bin: string;
      mean_predicted: number;
      observed_abusive_rate: number;
      count: number;
    }[];
  };
  active_thresholds: {
    auto_approve_threshold: number;
    escalate_threshold: number;
  };
  fairness_summary: string[];
  model_version?: string;
  language_segmented?: {
    language: string;
    sample_count: number;
    raw_accuracy: number;
    cost_weighted_accuracy: number;
    precision_abusive: number;
    recall_abusive: number;
    recall_with_inspect: number;
    fpr: number;
    macro_f1: number;
  }[];
  model_comparison?: Record<
    string,
    {
      cost_weighted_accuracy: number;
      raw_accuracy: number;
      fpr: number;
      macro_f1: number;
      roc_auc: number;
      pr_auc: number;
    }
  >;
}

export default function EvaluationPage() {
  const [data, setData] = useState<EvaluationResponse | null>(null);
  const [official, setOfficial] = useState<OfficialSummary | null>(null);
  const [approveThresh, setApproveThresh] = useState(0.22);
  const [escalateThresh, setEscalateThresh] = useState(0.58);

  useEffect(() => {
    apiFetch<OfficialSummary>("/api/official/summary").then(setOfficial).catch(() => {});
  }, []);

  useEffect(() => {
    const params = new URLSearchParams({
      approve_threshold: approveThresh.toFixed(2),
      escalate_threshold: escalateThresh.toFixed(2),
    });
    apiFetch<EvaluationResponse>(`/api/evaluation?${params.toString()}`)
      .then(setData)
      .catch(() => {});
  }, [approveThresh, escalateThresh]);

  const stations: EvalStation[] = official?.validation_score
    ? [
        {
          id: "PRIMARY",
          label: "Primary Score",
          value: official.validation_score.primary_score.toFixed(4),
          detail: "Chronological validation score (excl. hidden size-chart truth) vs Baseline 0.0474.",
          color: 0x32e6a1,
          hex: "#32E6A1",
        },
        {
          id: "SAVINGS",
          label: "Cost Savings",
          value: official.validation_score.components.savings.toFixed(4),
          detail: "70% weight under 10:1 wrong-block cost matrix.",
          color: 0xff2bd6,
          hex: "#FF2BD6",
        },
        {
          id: "FAIRNESS",
          label: "Fairness",
          value: official.validation_score.components.fairness_score.toFixed(4),
          detail: "20% weight measuring genuine flag-rate parity across cohorts.",
          color: 0xb026ff,
          hex: "#B026FF",
        },
        {
          id: "AP",
          label: "Avg Precision",
          value: official.validation_score.calibration_of_confidence_as_P_abusive.average_precision.toFixed(4),
          detail: "Ranking quality of calibrated P(abusive).",
          color: 0x2675ff,
          hex: "#2675FF",
        },
        {
          id: "BRIER",
          label: "Brier Score",
          value: official.validation_score.calibration_of_confidence_as_P_abusive.brier.toFixed(4),
          detail: "Proper scoring rule for calibrated probability accuracy.",
          color: 0xff9f43,
          hex: "#FF9F43",
        },
        {
          id: "ECE",
          label: "ECE (10 bins)",
          value: official.validation_score.calibration_of_confidence_as_P_abusive.ece_10_bins.toFixed(4),
          detail: "Expected Calibration Error across 10 probability bins.",
          color: 0xede7ff,
          hex: "#EDE7FF",
        },
      ]
    : [];

  return (
    <AppShell
      title="MODEL EVALUATION // 3D METRIC CHAMBER"
      subtitle="Cost-weighted accuracy (1 wrong block : 10 missed frauds), probability calibration, and threshold simulation"
    >
      <div className="space-y-6">
        {stations.length > 0 && <MetricChamber3D stations={stations} />}

        {official?.validation_score && official.official_dataset && (
          <div className="neural-panel border-[#FF2BD6]/35 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 text-[#FF2BD6]" />
                <h2 className="font-display text-lg font-semibold text-[#F8F5FF]">
                  Official RT-02 Chronological Validation ({official.official_model_version})
                </h2>
              </div>
              <span className="font-mono text-[11px] font-medium px-2.5 py-1 rounded border border-[#FF2BD6]/40 bg-[#FF2BD6]/15 text-[#EDE7FF]">
                {official.official_dataset.validation_period}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {stations.map((st) => (
                <div key={st.id} className="p-3.5 rounded-lg bg-[#090611] border border-[#B026FF]/25">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#B7A9C8]">{st.label}</div>
                  <div className="mt-1 text-lg font-bold font-mono tabular-nums" style={{ color: st.hex }}>
                    {st.value}
                  </div>
                </div>
              ))}
            </div>

            <p className="text-[11px] text-[#B7A9C8]">
              Evaluated using official <code className="font-mono text-[#FF2BD6]">evaluate.py</code> on{" "}
              <span className="font-mono text-[#F8F5FF]">14,062</span> chronological validation rows (Apr–Jun 2026) vs.
              Baseline <span className="font-mono text-[#F8F5FF]">0.0474</span>. Hidden test labels (
              <span className="font-mono text-[#F8F5FF]">16,932</span> rows) remain unseen.
            </p>
          </div>
        )}

        <div className="rounded-lg border border-[#FFB547]/40 bg-[#FFB547]/10 p-3.5 text-xs text-[#F8F5FF]">
          <strong className="text-[#FFB547]">Interactive Threshold Simulator (Synthetic Demo Split):</strong> Metrics
          below are computed on the local <strong className="font-mono">held-out synthetic test split</strong>. These
          are <strong>not</strong> real-world retailer results or the official 60,000-record dataset.
        </div>

        <div className="neural-panel rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-start gap-2.5">
              <Sliders className="h-5 w-5 text-[#FF2BD6] mt-0.5" />
              <div>
                <h2 className="font-display text-lg font-semibold text-[#F8F5FF]">
                  Cost-Sensitive Threshold Experimentation
                </h2>
                <p className="text-xs text-[#B7A9C8]">
                  Adjust decision boundaries to observe the trade-off between False Positives (Wrong Blocks), Missed
                  Frauds, and Inspection Volume.
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                setApproveThresh(0.22);
                setEscalateThresh(0.58);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#B026FF]/40 bg-[#1B122B] text-xs font-medium text-[#F8F5FF] hover:border-[#FF2BD6] transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Defaults
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-6 pt-1">
            <div className="p-3.5 rounded-lg bg-[#090611] border border-[#B026FF]/25">
              <div className="flex justify-between text-xs font-medium mb-2 text-[#F8F5FF]">
                <span>Auto-Approve Ceiling</span>
                <span className="font-mono text-[#32E6A1] font-semibold">
                  {(approveThresh * 100).toFixed(0)}%
                </span>
              </div>
              <input
                type="range"
                min="0.08"
                max="0.40"
                step="0.02"
                value={approveThresh}
                onChange={(e) => setApproveThresh(Math.min(escalateThresh - 0.1, Number(e.target.value)))}
                className="w-full accent-[#32E6A1] cursor-pointer"
              />
            </div>

            <div className="p-3.5 rounded-lg bg-[#090611] border border-[#B026FF]/25">
              <div className="flex justify-between text-xs font-medium mb-2 text-[#F8F5FF]">
                <span>Escalate Floor</span>
                <span className="font-mono text-[#FF426D] font-semibold">
                  {(escalateThresh * 100).toFixed(0)}%
                </span>
              </div>
              <input
                type="range"
                min="0.42"
                max="0.88"
                step="0.02"
                value={escalateThresh}
                onChange={(e) => setEscalateThresh(Math.max(approveThresh + 0.1, Number(e.target.value)))}
                className="w-full accent-[#FF426D] cursor-pointer"
              />
            </div>
          </div>
        </div>

        {!data ? (
          <div className="h-48 rounded-lg bg-[#130D20] border border-[#FF2BD6]/20 animate-pulse" />
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <MetricBox label="Cost-Weighted Accuracy" value={`${(data.metrics.cost_weighted_accuracy * 100).toFixed(2)}%`} accent="text-[#32E6A1]" />
              <MetricBox label="False-Positive Rate (Wrong Block)" value={`${(data.metrics.fpr * 100).toFixed(2)}%`} accent="text-[#32E6A1]" />
              <MetricBox label="ROC-AUC / PR-AUC" value={`${data.metrics.roc_auc.toFixed(3)} / ${data.metrics.pr_auc.toFixed(3)}`} accent="text-[#FF2BD6]" />
              <MetricBox label="Macro F1 Score" value={data.metrics.macro_f1.toFixed(4)} accent="text-[#B026FF]" />
              <MetricBox label="Escalation Precision / Recall" value={`${(data.metrics.precision_abusive * 100).toFixed(1)}% / ${(data.metrics.recall_abusive * 100).toFixed(1)}%`} />
              <MetricBox label="Intercept Recall (w/ Inspect)" value={`${(data.metrics.recall_with_inspect * 100).toFixed(2)}%`} accent="text-[#FFB547]" />
              <MetricBox label="Raw Accuracy" value={`${(data.metrics.raw_accuracy * 100).toFixed(2)}%`} />
              <MetricBox label="Calibration Brier Score" value={data.metrics.brier_score.toFixed(4)} accent="text-[#2675FF]" />
            </div>

            {data.language_segmented && data.language_segmented.length > 0 && (
              <div className="neural-panel rounded-xl p-5 space-y-3">
                <h2 className="font-display text-lg font-semibold text-[#F8F5FF]">
                  Language-Segmented Performance (Held-Out Synthetic Split)
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-[#090611] border-b border-[#FF2BD6]/20 font-mono text-[10px] text-[#B7A9C8] uppercase">
                      <tr>
                        <th className="py-2.5 px-3">Language</th>
                        <th className="py-2.5 px-3">Samples</th>
                        <th className="py-2.5 px-3">Cost-Weighted Acc</th>
                        <th className="py-2.5 px-3">FPR</th>
                        <th className="py-2.5 px-3">Intercept Recall</th>
                        <th className="py-2.5 px-3">Macro F1</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {data.language_segmented.map((row) => (
                        <tr key={row.language} className="hover:bg-[#1B122B]/80">
                          <td className="py-2.5 px-3 font-semibold text-[#F8F5FF]">{row.language}</td>
                          <td className="py-2.5 px-3 font-mono text-[#B7A9C8]">{row.sample_count}</td>
                          <td className="py-2.5 px-3 font-mono font-semibold text-[#32E6A1]">{(row.cost_weighted_accuracy * 100).toFixed(2)}%</td>
                          <td className="py-2.5 px-3 font-mono text-[#F8F5FF]">{(row.fpr * 100).toFixed(2)}%</td>
                          <td className="py-2.5 px-3 font-mono text-[#FF2BD6]">{(row.recall_with_inspect * 100).toFixed(1)}%</td>
                          <td className="py-2.5 px-3 font-mono text-[#F8F5FF]">{row.macro_f1.toFixed(4)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {data.model_comparison && Object.keys(data.model_comparison).length > 0 && (
              <div className="neural-panel rounded-xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-semibold text-[#F8F5FF]">Model Comparison Benchmark</h2>
                  <span className="font-mono text-[11px] px-2.5 py-0.5 rounded bg-[#B026FF]/20 border border-[#B026FF]/40 text-[#EDE7FF]">
                    Active: {data.model_version || "v2.0-hybrid-logreg"}
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-[#090611] border-b border-[#FF2BD6]/20 font-mono text-[10px] text-[#B7A9C8] uppercase">
                      <tr>
                        <th className="py-2.5 px-3">Model</th>
                        <th className="py-2.5 px-3">Cost-Weighted Acc</th>
                        <th className="py-2.5 px-3">Raw Acc</th>
                        <th className="py-2.5 px-3">FPR</th>
                        <th className="py-2.5 px-3">Macro F1</th>
                        <th className="py-2.5 px-3">ROC-AUC</th>
                        <th className="py-2.5 px-3">PR-AUC</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {Object.entries(data.model_comparison).map(([name, m]) => (
                        <tr key={name} className="hover:bg-[#1B122B]/80">
                          <td className="py-2.5 px-3 font-semibold text-[#F8F5FF]">{name}</td>
                          <td className="py-2.5 px-3 font-mono font-semibold text-[#32E6A1]">{(m.cost_weighted_accuracy * 100).toFixed(2)}%</td>
                          <td className="py-2.5 px-3 font-mono text-[#F8F5FF]">{(m.raw_accuracy * 100).toFixed(2)}%</td>
                          <td className="py-2.5 px-3 font-mono text-[#F8F5FF]">{(m.fpr * 100).toFixed(2)}%</td>
                          <td className="py-2.5 px-3 font-mono text-[#F8F5FF]">{m.macro_f1.toFixed(4)}</td>
                          <td className="py-2.5 px-3 font-mono text-[#FF2BD6]">{m.roc_auc.toFixed(4)}</td>
                          <td className="py-2.5 px-3 font-mono text-[#2675FF]">{m.pr_auc.toFixed(4)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="grid lg:grid-cols-2 gap-6">
              <div className="neural-panel rounded-xl p-5 space-y-4">
                <h2 className="font-display text-lg font-semibold text-[#F8F5FF]">
                  3-Way Routing Confusion Matrix (Synthetic Test n={data.metrics.sample_count})
                </h2>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-lg bg-[#32E6A1]/10 border border-[#32E6A1]/35">
                    <div className="text-[#B7A9C8]">Genuine → AUTO-APPROVE</div>
                    <div className="mt-1 text-xl font-bold font-mono text-[#32E6A1]">{data.metrics.confusion_matrix.true_negative_auto_approve}</div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-[#FF426D]/10 border border-[#FF426D]/35">
                    <div className="text-[#B7A9C8]">Genuine → ESCALATE (10x cost)</div>
                    <div className="mt-1 text-xl font-bold font-mono text-[#FF426D]">{data.metrics.confusion_matrix.false_positive_wrong_block}</div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-[#FFB547]/10 border border-[#FFB547]/35">
                    <div className="text-[#B7A9C8]">Routed to INSPECT (Gen / Abus)</div>
                    <div className="mt-1 text-xl font-bold font-mono text-[#FFB547]">
                      {data.metrics.confusion_matrix.inspect_genuine} / {data.metrics.confusion_matrix.inspect_abusive}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-[#2675FF]/10 border border-[#2675FF]/35">
                    <div className="text-[#B7A9C8]">Abusive → ESCALATE / Missed</div>
                    <div className="mt-1 text-xl font-bold font-mono text-[#EDE7FF]">
                      {data.metrics.confusion_matrix.true_positive_escalate} / {data.metrics.confusion_matrix.false_negative_missed_fraud}
                    </div>
                  </div>
                </div>
                <p className="text-[11px] text-[#B7A9C8]">
                  Cost Policy: <span className="font-mono text-[#F8F5FF]">{data.metrics.cost_ratio}</span>. Inspect
                  carries a minor operational review cost and protects genuine customers from false blocks.
                </p>
              </div>

              <div className="neural-panel rounded-xl p-5">
                <h2 className="font-display text-lg font-semibold text-[#F8F5FF] mb-4">
                  Probability Calibration Curve (Reliability)
                </h2>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data.metrics.calibration_bins}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,43,214,0.14)" />
                      <XAxis dataKey="bin" tick={{ fontSize: 11, fill: "#B7A9C8" }} />
                      <YAxis tick={{ fontSize: 11, fill: "#B7A9C8" }} domain={[0, 1]} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#090611",
                          border: "1px solid rgba(255,43,214,0.45)",
                          borderRadius: "8px",
                          color: "#F8F5FF",
                          fontSize: "12px",
                        }}
                      />
                      <Line type="monotone" dataKey="mean_predicted" stroke="#FF2BD6" name="Predicted Prob" strokeWidth={2.5} dot={{ fill: "#FF2BD6", r: 3 }} />
                      <Line type="monotone" dataKey="observed_abusive_rate" stroke="#32E6A1" name="Observed Rate" strokeWidth={2} dot={{ fill: "#32E6A1", r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}

function MetricBox({ label, value, accent = "text-[#F8F5FF]" }: { label: string; value: string; accent?: string }) {
  return (
    <div className="neural-panel rounded-lg p-4">
      <div className="font-mono text-[10px] uppercase tracking-wider text-[#B7A9C8]">{label}</div>
      <div className={`mt-1.5 text-xl font-bold font-mono tabular-nums ${accent}`}>{value}</div>
    </div>
  );
}
