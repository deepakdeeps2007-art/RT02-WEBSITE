"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { DecisionBadge } from "@/components/DecisionBadge";
import { RiskGauge } from "@/components/RiskGauge";
import { apiFetch } from "@/lib/api";

interface FeatureContribution {
  feature: string;
  label: string;
  value: number;
  contribution: number;
  direction: string;
}

interface ReturnDetail {
  request_code: string;
  is_demo: boolean;
  demo_scenario: string | null;
  created_at: string;
  effective_decision: string;
  customer: {
    external_id: string;
    tenure_days: number;
    prior_order_count: number;
    prior_return_count: number;
    prior_return_rate: number;
    segment: string;
  };
  product: {
    sku: string;
    name: string;
    category: string;
    sub_category: string;
    price: number;
    ordered_size: string;
    size_chart: Record<string, string>;
    fit_notes: string;
  };
  order: {
    external_id: string;
    order_value: number;
    discount_used: boolean;
    discount_pct: number;
    delivery_days: number;
    payment_method: string;
  };
  text_intelligence: {
    original_text: string;
    normalized_text: string;
    detected_language: string;
    word_count: number;
    is_short_or_ambiguous: boolean;
    predicted_grievance: string;
    fit_direction: string;
  };
  decision_engine: {
    ai_decision: string;
    risk_score: number;
    confidence_score: number;
    calibrated_probability: number;
    is_calibrated: boolean;
    model_version?: string;
    explanation_summary: string;
    risk_factors: string[];
    genuine_factors: string[];
    feature_contributions: FeatureContribution[];
    limitations_warnings: string[];
    suggested_resolution_message: string;
  };
  reviews: {
    id: number;
    original_ai_decision: string;
    final_human_decision: string;
    reviewer_name: string;
    action_type: string;
    review_note: string;
    is_override: boolean;
    created_at: string;
  }[];
}

export default function ReturnDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [data, setData] = useState<ReturnDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState("");

  const loadDetail = () => {
    setLoading(true);
    apiFetch<ReturnDetail>(`/api/returns/${encodeURIComponent(id)}`)
      .then((res) => {
        setData(res);
        setError("");
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleReview = async (actionType: string) => {
    setSubmitting(true);
    setToast("");
    try {
      await apiFetch(`/api/returns/${encodeURIComponent(id)}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action_type: actionType,
          reviewer_name: "Ops Analyst",
          review_note: note || `Actioned via Return Investigation (${actionType})`,
        }),
      });
      setToast(`Decision updated (${actionType}) and recorded in audit log.`);
      setNote("");
      loadDetail();
    } catch (e: unknown) {
      setToast(e instanceof Error ? e.message : "Failed to update decision");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell
      title={`CASE INVESTIGATION // ${id}`}
      subtitle="Calibrated risk intelligence, multilingual NLP, and human-in-the-loop override"
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <Link href="/returns" className="inline-flex items-center gap-1.5 font-mono text-xs text-[#00E5FF] hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" />
            BACK TO RETURNS
          </Link>
          {data?.demo_scenario && (
            <span className="rounded-md bg-[#8B5CF6]/15 border border-[#8B5CF6]/40 px-3 py-1 font-mono text-xs text-[#67E8F9]">
              {data.demo_scenario}
            </span>
          )}
        </div>

        {error && (
          <div className="rounded-md border border-[#F05268]/40 bg-[#F05268]/10 p-4 text-sm text-[#F05268]">{error}</div>
        )}

        {toast && (
          <div className="rounded-md border border-[#20C997]/40 bg-[#20C997]/10 p-3 text-xs font-semibold text-[#20C997]">
            {toast}
          </div>
        )}

        {loading && !data ? (
          <div className="h-64 rounded-lg bg-[#111B2C] border border-[#00E5FF]/15 animate-pulse" />
        ) : data ? (
          <>
            {/* Risk Intelligence Panel */}
            <div className="neural-panel rounded-xl p-5 grid lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-3">
                <RiskGauge
                  probability={data.decision_engine.calibrated_probability}
                  decision={data.effective_decision}
                />
              </div>

              <div className="lg:col-span-9 space-y-4">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">
                    RISK INTELLIGENCE PANEL // EFFECTIVE DECISION:
                  </span>
                  <DecisionBadge decision={data.effective_decision} />
                  <span className="font-mono text-xs text-[#94A3B8]">
                    AI Recommendation: <strong className="text-[#F8FAFC]">{data.decision_engine.ai_decision}</strong>
                  </span>
                </div>

                <p className="text-sm text-[#F8FAFC] font-medium leading-relaxed">
                  {data.decision_engine.explanation_summary}
                </p>

                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-md border border-[#00E5FF]/20 bg-[#090D18] px-3 py-2">
                    <div className="font-mono text-[10px] text-[#94A3B8]">RISK SCORE</div>
                    <div className="font-mono text-lg font-bold text-[#00E5FF]">{data.decision_engine.risk_score}/100</div>
                  </div>
                  <div className="rounded-md border border-[#8B5CF6]/25 bg-[#090D18] px-3 py-2">
                    <div className="font-mono text-[10px] text-[#94A3B8]">CONFIDENCE</div>
                    <div className="font-mono text-lg font-bold text-[#A855F7]">{data.decision_engine.confidence_score}%</div>
                  </div>
                  <div className="rounded-md border border-[#20C997]/25 bg-[#090D18] px-3 py-2">
                    <div className="font-mono text-[10px] text-[#94A3B8]">MODEL VERSION</div>
                    <div className="font-mono text-xs font-bold text-[#20C997] mt-1 truncate">
                      {data.decision_engine.model_version || "v2.0-hybrid-logreg"}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Customer & Product Context */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="neural-panel rounded-lg p-5 space-y-3">
                <h2 className="font-display text-base font-semibold text-[#00E5FF]">Customer &amp; Order Context</h2>
                <div className="grid grid-cols-2 gap-y-2 text-xs">
                  <div className="text-[#94A3B8]">Customer ID</div>
                  <div className="font-mono text-[#F8FAFC]">{data.customer.external_id} ({data.customer.segment})</div>
                  <div className="text-[#94A3B8]">Account Tenure</div>
                  <div className="font-mono text-[#F8FAFC]">{data.customer.tenure_days} days</div>
                  <div className="text-[#94A3B8]">Prior Orders / Returns</div>
                  <div className="font-mono text-[#F8FAFC]">
                    {data.customer.prior_order_count} orders · {data.customer.prior_return_count} returns ({(data.customer.prior_return_rate * 100).toFixed(0)}%)
                  </div>
                  <div className="text-[#94A3B8]">Order Value &amp; Payment</div>
                  <div className="font-mono text-[#F8FAFC]">₹{data.order.order_value.toLocaleString()} · {data.order.payment_method}</div>
                  <div className="text-[#94A3B8]">Discount / Delivery</div>
                  <div className="font-mono text-[#F8FAFC]">{data.order.discount_pct}% · {data.order.delivery_days} days</div>
                </div>
              </div>

              <div className="neural-panel rounded-lg p-5 space-y-3">
                <h2 className="font-display text-base font-semibold text-[#8B5CF6]">Product &amp; Sizing Context</h2>
                <div className="grid grid-cols-2 gap-y-2 text-xs">
                  <div className="text-[#94A3B8]">Product</div>
                  <div className="text-[#F8FAFC] font-medium">{data.product.name} ({data.product.sku})</div>
                  <div className="text-[#94A3B8]">Category</div>
                  <div className="text-[#F8FAFC]">{data.product.category} / {data.product.sub_category}</div>
                  <div className="text-[#94A3B8]">Ordered Size</div>
                  <div className="font-mono text-[#F8FAFC]">{data.product.ordered_size}</div>
                  <div className="text-[#94A3B8]">Fit Guidance</div>
                  <div className="text-[#94A3B8]">{data.product.fit_notes}</div>
                </div>
              </div>
            </div>

            {/* Text Intelligence & Feature Contributions */}
            <div className="grid lg:grid-cols-2 gap-6">
              <div className="neural-panel rounded-lg p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-semibold text-[#F8FAFC]">Multilingual Text Intelligence</h2>
                  <span className="rounded bg-[#090D18] border border-[#00E5FF]/25 px-2.5 py-0.5 font-mono text-[11px] text-[#67E8F9]">
                    {data.text_intelligence.detected_language}
                  </span>
                </div>
                <div className="space-y-2.5 text-xs">
                  <div>
                    <div className="font-mono text-[10px] text-[#94A3B8] uppercase">Original Customer Reason</div>
                    <div className="mt-1 p-3 rounded bg-[#090D18] border border-[#00E5FF]/15 text-[#F8FAFC]">
                      &ldquo;{data.text_intelligence.original_text}&rdquo;
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] text-[#94A3B8] uppercase">Normalized Text</div>
                    <div className="mt-1 p-2.5 rounded bg-[#090D18] border border-[#00E5FF]/15 text-[#94A3B8] font-mono text-[11px]">
                      {data.text_intelligence.normalized_text}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <span className="px-2.5 py-1 rounded bg-[#2675FF]/15 border border-[#2675FF]/35 font-mono text-[11px] text-[#67E8F9]">
                      {data.text_intelligence.predicted_grievance.replace(/_/g, " ")}
                    </span>
                    {data.text_intelligence.fit_direction !== "none" && (
                      <span className="px-2.5 py-1 rounded bg-[#8B5CF6]/15 border border-[#8B5CF6]/35 font-mono text-[11px] text-[#A855F7]">
                        {data.text_intelligence.fit_direction.replace(/_/g, " ")}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="neural-panel rounded-lg p-5 space-y-4">
                <h2 className="font-display text-base font-semibold text-[#F8FAFC]">Feature Contributions (Log-Odds)</h2>
                <div className="space-y-2.5">
                  {data.decision_engine.feature_contributions.map((fc) => {
                    const widthPct = Math.min(100, Math.abs(fc.contribution) * 65);
                    const isRisk = fc.contribution > 0;
                    return (
                      <div key={fc.feature} className="space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span className="text-[#F8FAFC]">{fc.label}</span>
                          <span className={`font-mono font-semibold ${isRisk ? "text-[#F05268]" : "text-[#20C997]"}`}>
                            {isRisk ? "+" : ""}{fc.contribution.toFixed(2)}
                          </span>
                        </div>
                        <div className="h-2 w-full bg-[#090D18] rounded overflow-hidden">
                          <div
                            className={`h-full ${isRisk ? "bg-[#F05268]" : "bg-[#20C997]"}`}
                            style={{ width: `${Math.max(6, widthPct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Evidence & Resolution Message */}
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="neural-panel rounded-lg p-5 space-y-2.5">
                <h3 className="font-mono text-xs font-semibold uppercase text-[#F05268]">Contributing Risk Signals</h3>
                <ul className="space-y-1.5 text-xs text-[#94A3B8] list-disc pl-4">
                  {data.decision_engine.risk_factors.length ? (
                    data.decision_engine.risk_factors.map((r, i) => <li key={i}>{r}</li>)
                  ) : (
                    <li>No elevated risk signals triggered.</li>
                  )}
                </ul>
              </div>

              <div className="neural-panel rounded-lg p-5 space-y-2.5">
                <h3 className="font-mono text-xs font-semibold uppercase text-[#20C997]">Reasons Against Fraud</h3>
                <ul className="space-y-1.5 text-xs text-[#94A3B8] list-disc pl-4">
                  {data.decision_engine.genuine_factors.map((g, i) => (
                    <li key={i}>{g}</li>
                  ))}
                </ul>
              </div>

              <div className="neural-panel rounded-lg p-5 space-y-2.5">
                <h3 className="font-mono text-xs font-semibold uppercase text-[#00E5FF] flex items-center gap-1.5">
                  <MessageSquare className="h-3.5 w-3.5" />
                  Customer Resolution Draft
                </h3>
                <p className="text-xs text-[#F8FAFC] leading-relaxed bg-[#090D18] border border-[#00E5FF]/20 rounded p-3">
                  {data.decision_engine.suggested_resolution_message}
                </p>
              </div>
            </div>

            {/* Limitations */}
            <div className="rounded-lg border border-[#F5B942]/35 bg-[#F5B942]/10 p-4 flex items-start gap-3 text-xs text-[#F8FAFC]">
              <AlertTriangle className="h-4 w-4 text-[#F5B942] shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-[#F5B942]">Responsible AI &amp; Model Limitations</div>
                <ul className="mt-1 list-disc pl-4 space-y-0.5 text-[#94A3B8]">
                  {data.decision_engine.limitations_warnings.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Human Review Controls */}
            <div className="neural-panel rounded-lg p-5 space-y-4">
              <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">Human-in-the-Loop Review &amp; Override</h2>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={2}
                placeholder="Optional analyst review note for audit trail..."
                className="w-full rounded-md border border-[#00E5FF]/25 bg-[#090D18] p-2.5 text-xs text-[#F8FAFC] placeholder:text-[#94A3B8]/60 focus:outline-none focus:border-[#00E5FF]"
              />
              <div className="flex flex-wrap gap-2.5">
                <button
                  disabled={submitting}
                  onClick={() => handleReview("approve")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#20C997] text-[#060810] text-xs font-semibold hover:opacity-90 disabled:opacity-50"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Approve Return
                </button>
                <button
                  disabled={submitting}
                  onClick={() => handleReview("inspect")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#F5B942] text-[#060810] text-xs font-semibold hover:opacity-90 disabled:opacity-50"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Send for Inspection
                </button>
                <button
                  disabled={submitting}
                  onClick={() => handleReview("escalate")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#F05268] text-white text-xs font-semibold hover:opacity-90 disabled:opacity-50"
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Escalate for Review
                </button>
                <button
                  disabled={submitting}
                  onClick={() => handleReview("mark_genuine")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#20C997]/40 bg-[#20C997]/10 text-[#20C997] text-xs font-semibold hover:bg-[#20C997]/20 disabled:opacity-50"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Mark Genuine
                </button>
                <button
                  disabled={submitting}
                  onClick={() => handleReview("mark_abusive")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#F05268]/40 bg-[#F05268]/10 text-[#F05268] text-xs font-semibold hover:bg-[#F05268]/20 disabled:opacity-50"
                >
                  Mark Potentially Abusive
                </button>
              </div>

              {data.reviews.length > 0 && (
                <div className="pt-3 border-t border-[#00E5FF]/15 space-y-2">
                  <div className="font-mono text-[11px] text-[#94A3B8] uppercase">Review Audit History</div>
                  {data.reviews.map((rev) => (
                    <div key={rev.id} className="text-xs bg-[#090D18] border border-[#00E5FF]/15 rounded p-2.5 flex flex-wrap justify-between gap-2">
                      <div>
                        <span className="font-semibold text-[#F8FAFC]">{rev.reviewer_name}</span> set{" "}
                        <span className="font-mono font-semibold text-[#00E5FF]">{rev.final_human_decision}</span>{" "}
                        {rev.is_override && <span className="text-[#EC4899] font-mono">(Override)</span>}
                        {rev.review_note && <span className="text-[#94A3B8]"> — {rev.review_note}</span>}
                      </div>
                      <span className="font-mono text-[#94A3B8]">{rev.created_at.slice(0, 19).replace("T", " ")}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : null}
      </div>
    </AppShell>
  );
}
