"use client";

import { useEffect, useState } from "react";
import { RotateCcw, Sliders, ShieldCheck } from "lucide-react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/api";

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

  return (
    <AppShell
      title="MODEL EVALUATION // BENCHMARKS"
      subtitle="Cost-weighted accuracy (1 wrong block : 10 missed frauds), probability calibration, and threshold simulation"
    >
      <div className="space-y-6">
        {official?.validation_score && official.official_dataset && (
          <div className="neural-panel border-[#00E5FF]/30 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 text-[#00E5FF]" />
                <h2 className="font-heading text-lg font-semibold text-[#F8FAFC]">
                  Official RT-02 Chronological Validation ({official.official_model_version})
                </h2>
              </div>
              <span className="font-mono text-[11px] font-medium px-2.5 py-1 rounded border border-[#00E5FF]/30 bg-[#00E5FF]/10 text-[#67E8F9]">
                {official.official_dataset.validation_period}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div className="p-3.5 rounded-lg bg-[#0D1424] border border-white/10">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
                  Primary Score
                </div>
                <div className="mt-1 text-lg font-bold font-mono tabular-nums text-[#20C997]">
                  {official.validation_score.primary_score.toFixed(4)}
                </div>
                <div className="text-[10px] text-[#64748B]">Excludes hidden size truth</div>
              </div>
              <div className="p-3.5 rounded-lg bg-[#0D1424] border border-white/10">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
                  Cost Savings (70%)
                </div>
                <div className="mt-1 text-lg font-bold font-mono tabular-nums text-[#F8FAFC]">
                  {official.validation_score.components.savings.toFixed(4)}
                </div>
                <div className="text-[10px] text-[#64748B]">vs. Baseline 0.0474</div>
              </div>
              <div className="p-3.5 rounded-lg bg-[#0D1424] border border-white/10">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
                  Fairness (20%)
                </div>
                <div className="mt-1 text-lg font-bold font-mono tabular-nums text-[#8B5CF6]">
                  {official.validation_score.components.fairness_score.toFixed(4)}
                </div>
                <div className="text-[10px] text-[#64748B]">Smoothed group parity</div>
              </div>
              <div className="p-3.5 rounded-lg bg-[#0D1424] border border-white/10">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
                  Average Precision
                </div>
                <div className="mt-1 text-lg font-bold font-mono tabular-nums text-[#00E5FF]">
                  {official.validation_score.calibration_of_confidence_as_P_abusive.average_precision.toFixed(4)}
                </div>
                <div className="text-[10px] text-[#64748B]">P(abusive) ranking</div>
              </div>
              <div className="p-3.5 rounded-lg bg-[#0D1424] border border-white/10">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
                  Brier Score
                </div>
                <div className="mt-1 text-lg font-bold font-mono tabular-nums text-[#67E8F9]">
                  {official.validation_score.calibration_of_confidence_as_P_abusive.brier.toFixed(4)}
                </div>
                <div className="text-[10px] text-[#64748B]">Lower is better</div>
              </div>
              <div className="p-3.5 rounded-lg bg-[#0D1424] border border-white/10">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
                  ECE (10 bins)
                </div>
                <div className="mt-1 text-lg font-bold font-mono tabular-nums text-[#67E8F9]">
                  {official.validation_score.calibration_of_confidence_as_P_abusive.ece_10_bins.toFixed(4)}
                </div>
                <div className="text-[10px] text-[#64748B]">Calibration error</div>
              </div>
            </div>

            <p className="text-[11px] text-[#94A3B8]">
              Evaluated using official <code className="font-mono text-[#00E5FF]">evaluate.py</code> on{" "}
              <span className="font-mono text-[#F8FAFC]">14,062</span> chronological validation rows (Apr–Jun 2026) vs.
              Baseline <span className="font-mono text-[#F8FAFC]">0.0474</span>. Hidden test labels (
              <span className="font-mono text-[#F8FAFC]">16,932</span> rows) remain unseen.
            </p>
          </div>
        )}

        <div className="rounded-lg border border-[#F5B942]/35 bg-[#F5B942]/10 p-3.5 text-xs text-[#F8FAFC]">
          <strong className="text-[#F5B942]">Interactive Threshold Simulator (Synthetic Demo Split):</strong> Metrics
          below are computed on the local <strong className="font-mono">held-out synthetic test split</strong>. These
          are <strong>not</strong> real-world retailer results or the official 60,000-record dataset.
        </div>

        <div className="neural-panel p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-start gap-2.5">
              <Sliders className="h-5 w-5 text-[#00E5FF] mt-0.5" />
              <div>
                <h2 className="font-heading text-lg font-semibold text-[#F8FAFC]">
                  Cost-Sensitive Threshold Experimentation
                </h2>
                <p className="text-xs text-[#94A3B8]">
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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-white/15 bg-[#172238] text-xs font-medium text-[#F8FAFC] hover:border-[#00E5FF]/50 hover:text-[#00E5FF] transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Defaults
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-6 pt-1">
            <div className="p-3.5 rounded-lg bg-[#0D1424] border border-white/10">
              <div className="flex justify-between text-xs font-medium mb-2 text-[#F8FAFC]">
                <span>Auto-Approve Ceiling</span>
                <span className="font-mono text-[#20C997] font-semibold">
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
                className="w-full accent-[#20C997] cursor-pointer"
              />
            </div>

            <div className="p-3.5 rounded-lg bg-[#0D1424] border border-white/10">
              <div className="flex justify-between text-xs font-medium mb-2 text-[#F8FAFC]">
                <span>Escalate Floor</span>
                <span className="font-mono text-[#F05268] font-semibold">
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
                className="w-full accent-[#F05268] cursor-pointer"
              />
            </div>
          </div>
        </div>

        {!data ? (
          <div className="h-48 rounded-lg bg-[#111B2C] border border-white/10 animate-pulse" />
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <MetricBox
                label="Cost-Weighted Accuracy"
                value={`${(data.metrics.cost_weighted_accuracy * 100).toFixed(2)}%`}
                accent="text-[#20C997]"
              />
              <MetricBox
                label="False-Positive Rate (Wrong Block)"
                value={`${(data.metrics.fpr * 100).toFixed(2)}%`}
                accent="text-[#20C997]"
              />
              <MetricBox
                label="ROC-AUC / PR-AUC"
                value={`${data.metrics.roc_auc.toFixed(3)} / ${data.metrics.pr_auc.toFixed(3)}`}
                accent="text-[#00E5FF]"
              />
              <MetricBox label="Macro F1 Score" value={data.metrics.macro_f1.toFixed(4)} accent="text-[#8B5CF6]" />
              <MetricBox
                label="Escalation Precision / Recall"
                value={`${(data.metrics.precision_abusive * 100).toFixed(1)}% / ${(data.metrics.recall_abusive * 100).toFixed(1)}%`}
              />
              <MetricBox
                label="Intercept Recall (w/ Inspect)"
                value={`${(data.metrics.recall_with_inspect * 100).toFixed(2)}%`}
                accent="text-[#F5B942]"
              />
              <MetricBox label="Raw Accuracy" value={`${(data.metrics.raw_accuracy * 100).toFixed(2)}%`} />
              <MetricBox
                label="Calibration Brier Score"
                value={data.metrics.brier_score.toFixed(4)}
                accent="text-[#67E8F9]"
              />
            </div>

            {data.language_segmented && data.language_segmented.length > 0 && (
              <div className="neural-panel p-5 space-y-3">
                <h2 className="font-heading text-lg font-semibold text-[#F8FAFC]">
                  Language-Segmented Performance (Held-Out Synthetic Split)
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-[#0D1424] border-b border-white/10 font-mono text-[11px] text-[#94A3B8] uppercase">
                      <tr>
                        <th className="py-2.5 px-3">Language</th>
                        <th className="py-2.5 px-3">Samples</th>
                        <th className="py-2.5 px-3">Cost-Weighted Acc</th>
                        <th className="py-2.5 px-3">FPR</th>
                        <th className="py-2.5 px-3">Intercept Recall</th>
                        <th className="py-2.5 px-3">Macro F1</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {data.language_segmented.map((row) => (
                        <tr key={row.language} className="hover:bg-[#172238]/60 transition-colors">
                          <td className="py-2.5 px-3 font-semibold text-[#F8FAFC]">{row.language}</td>
                          <td className="py-2.5 px-3 font-mono tabular-nums text-[#94A3B8]">{row.sample_count}</td>
                          <td className="py-2.5 px-3 font-mono tabular-nums font-semibold text-[#20C997]">
                            {(row.cost_weighted_accuracy * 100).toFixed(2)}%
                          </td>
                          <td className="py-2.5 px-3 font-mono tabular-nums text-[#F8FAFC]">
                            {(row.fpr * 100).toFixed(2)}%
                          </td>
                          <td className="py-2.5 px-3 font-mono tabular-nums text-[#67E8F9]">
                            {(row.recall_with_inspect * 100).toFixed(1)}%
                          </td>
                          <td className="py-2.5 px-3 font-mono tabular-nums text-[#F8FAFC]">
                            {row.macro_f1.toFixed(4)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {data.model_comparison && Object.keys(data.model_comparison).length > 0 && (
              <div className="neural-panel p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-heading text-lg font-semibold text-[#F8FAFC]">Model Comparison Benchmark</h2>
                  <span className="font-mono text-[11px] px-2.5 py-0.5 rounded bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 text-[#C4B5FD]">
                    Active: {data.model_version || "v2.0-hybrid-logreg"}
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-[#0D1424] border-b border-white/10 font-mono text-[11px] text-[#94A3B8] uppercase">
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
                    <tbody className="divide-y divide-white/10">
                      {Object.entries(data.model_comparison).map(([name, m]) => (
                        <tr key={name} className="hover:bg-[#172238]/60 transition-colors">
                          <td className="py-2.5 px-3 font-semibold text-[#F8FAFC]">{name}</td>
                          <td className="py-2.5 px-3 font-mono tabular-nums font-semibold text-[#20C997]">
                            {(m.cost_weighted_accuracy * 100).toFixed(2)}%
                          </td>
                          <td className="py-2.5 px-3 font-mono tabular-nums text-[#F8FAFC]">
                            {(m.raw_accuracy * 100).toFixed(2)}%
                          </td>
                          <td className="py-2.5 px-3 font-mono tabular-nums text-[#F8FAFC]">
                            {(m.fpr * 100).toFixed(2)}%
                          </td>
                          <td className="py-2.5 px-3 font-mono tabular-nums text-[#F8FAFC]">
                            {m.macro_f1.toFixed(4)}
                          </td>
                          <td className="py-2.5 px-3 font-mono tabular-nums text-[#00E5FF]">
                            {m.roc_auc.toFixed(4)}
                          </td>
                          <td className="py-2.5 px-3 font-mono tabular-nums text-[#67E8F9]">
                            {m.pr_auc.toFixed(4)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="grid lg:grid-cols-2 gap-6">
              <div className="neural-panel p-5 space-y-4">
                <h2 className="font-heading text-lg font-semibold text-[#F8FAFC]">
                  3-Way Routing Confusion Matrix (Synthetic Test n={data.metrics.sample_count})
                </h2>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-lg bg-[#20C997]/10 border border-[#20C997]/30">
                    <div className="text-[#94A3B8]">Genuine → AUTO-APPROVE</div>
                    <div className="mt-1 text-xl font-bold font-mono tabular-nums text-[#20C997]">
                      {data.metrics.confusion_matrix.true_negative_auto_approve}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-[#F05268]/10 border border-[#F05268]/30">
                    <div className="text-[#94A3B8]">Genuine → ESCALATE (10x cost)</div>
                    <div className="mt-1 text-xl font-bold font-mono tabular-nums text-[#F05268]">
                      {data.metrics.confusion_matrix.false_positive_wrong_block}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-[#F5B942]/10 border border-[#F5B942]/30">
                    <div className="text-[#94A3B8]">Routed to INSPECT (Gen / Abus)</div>
                    <div className="mt-1 text-xl font-bold font-mono tabular-nums text-[#F5B942]">
                      {data.metrics.confusion_matrix.inspect_genuine} / {data.metrics.confusion_matrix.inspect_abusive}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-[#2675FF]/10 border border-[#2675FF]/30">
                    <div className="text-[#94A3B8]">Abusive → ESCALATE / Missed</div>
                    <div className="mt-1 text-xl font-bold font-mono tabular-nums text-[#67E8F9]">
                      {data.metrics.confusion_matrix.true_positive_escalate} /{" "}
                      {data.metrics.confusion_matrix.false_negative_missed_fraud}
                    </div>
                  </div>
                </div>
                <p className="text-[11px] text-[#94A3B8]">
                  Cost Policy: <span className="font-mono text-[#F8FAFC]">{data.metrics.cost_ratio}</span>. Inspect
                  carries a minor operational review cost and protects genuine customers from false blocks.
                </p>
              </div>

              <div className="neural-panel p-5">
                <h2 className="font-heading text-lg font-semibold text-[#F8FAFC] mb-4">
                  Probability Calibration Curve (Reliability)
                </h2>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data.metrics.calibration_bins}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                      <XAxis dataKey="bin" tick={{ fontSize: 11, fill: "#94A3B8" }} stroke="#475569" />
                      <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} domain={[0, 1]} stroke="#475569" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#0D1424",
                          borderColor: "rgba(0,229,255,0.3)",
                          borderRadius: "8px",
                          color: "#F8FAFC",
                          fontSize: "12px",
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="mean_predicted"
                        stroke="#00E5FF"
                        name="Predicted Prob"
                        strokeWidth={2.5}
                        dot={{ fill: "#00E5FF", r: 3 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="observed_abusive_rate"
                        stroke="#20C997"
                        name="Observed Rate"
                        strokeWidth={2}
                        dot={{ fill: "#20C997", r: 3 }}
                      />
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

function MetricBox({
  label,
  value,
  accent = "text-[#F8FAFC]",
}: {
  label: string;
  value: string;
  accent?: string;
}) {
  return (
    <div className="neural-panel p-4">
      <div className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">{label}</div>
      <div className={`mt-1.5 text-xl font-bold font-mono tabular-nums ${accent}`}>{value}</div>
    </div>
  );
}
