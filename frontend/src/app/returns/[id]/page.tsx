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
    matched_quality_terms: string[];
    matched_fit_terms: string[];
    matched_wrong_item_terms: string[];
    matched_claim_risk_terms: string[];
  };
  decision_engine: {
    ai_decision: string;
    risk_score: number;
    confidence_score: number;
    calibrated_probability: number;
    is_calibrated: boolean;
    explanation_summary: string;
    structured_signals: string[];
    text_signals: string[];
    risk_factors: string[];
    genuine_factors: string[];
    recommended_checks: string[];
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
          review_note: note || `Actioned via Return Review Workspace (${actionType})`,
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
      title={`Explainable AI & Review · ${id}`}
      subtitle="Feature attribution, multilingual text intelligence, and human-in-the-loop override"
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <Link href="/returns" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B0883D] hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Return Requests
          </Link>
          {data?.demo_scenario && (
            <span className="rounded-md bg-[#D9B061]/20 border border-[#D9B061]/50 px-3 py-1 text-xs font-semibold text-[#202724]">
              {data.demo_scenario}
            </span>
          )}
        </div>

        {error && (
          <div className="rounded-md border border-[#C65353]/40 bg-[#C65353]/10 p-4 text-sm text-[#C65353]">{error}</div>
        )}

        {toast && (
          <div className="rounded-md border border-[#25845A]/30 bg-[#25845A]/10 p-3 text-xs font-semibold text-[#25845A]">
            {toast}
          </div>
        )}

        {loading && !data ? (
          <div className="h-64 rounded-lg bg-white border border-[#DCE5E1] animate-pulse" />
        ) : data ? (
          <>
            {/* Top Decision Banner */}
            <div className="bg-white border border-[#DCE5E1] rounded-lg p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#68736F]">
                    Effective Decision
                  </span>
                  <DecisionBadge decision={data.effective_decision} />
                  <span className="text-xs text-[#68736F]">
                    Original AI Prediction: <strong className="text-[#202724]">{data.decision_engine.ai_decision}</strong>
                  </span>
                </div>
                <p className="text-sm text-[#202724] font-medium">
                  {data.decision_engine.explanation_summary}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 shrink-0">
                <div className="rounded-md border border-[#DCE5E1] bg-[#F1F6F4] px-3 py-2 text-center">
                  <div className="text-[11px] text-[#68736F]">Risk Score</div>
                  <div className="text-lg font-bold text-[#202724]">{data.decision_engine.risk_score}/100</div>
                </div>
                <div className="rounded-md border border-[#DCE5E1] bg-[#F1F6F4] px-3 py-2 text-center">
                  <div className="text-[11px] text-[#68736F]">Calibrated Prob.</div>
                  <div className="text-lg font-bold text-[#B0883D]">
                    {(data.decision_engine.calibrated_probability * 100).toFixed(1)}%
                  </div>
                </div>
                <div className="rounded-md border border-[#DCE5E1] bg-[#F1F6F4] px-3 py-2 text-center">
                  <div className="text-[11px] text-[#68736F]">Confidence</div>
                  <div className="text-lg font-bold text-[#25845A]">{data.decision_engine.confidence_score}%</div>
                </div>
              </div>
            </div>

            {/* Customer & Product Info */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white border border-[#DCE5E1] rounded-lg p-5 space-y-3">
                <h2 className="font-serif text-lg font-semibold text-[#202724]">Customer &amp; Order Context</h2>
                <div className="grid grid-cols-2 gap-y-2 text-xs">
                  <div className="text-[#68736F]">Customer ID</div>
                  <div className="font-medium text-[#202724]">{data.customer.external_id} ({data.customer.segment})</div>
                  <div className="text-[#68736F]">Account Tenure</div>
                  <div className="font-medium text-[#202724]">{data.customer.tenure_days} days</div>
                  <div className="text-[#68736F]">Prior Orders / Returns</div>
                  <div className="font-medium text-[#202724]">
                    {data.customer.prior_order_count} orders · {data.customer.prior_return_count} returns ({(data.customer.prior_return_rate * 100).toFixed(0)}%)
                  </div>
                  <div className="text-[#68736F]">Order Value &amp; Payment</div>
                  <div className="font-medium text-[#202724]">₹{data.order.order_value.toLocaleString()} · {data.order.payment_method}</div>
                  <div className="text-[#68736F]">Discount / Delivery</div>
                  <div className="font-medium text-[#202724]">{data.order.discount_pct}% discount · {data.order.delivery_days} days</div>
                </div>
              </div>

              <div className="bg-white border border-[#DCE5E1] rounded-lg p-5 space-y-3">
                <h2 className="font-serif text-lg font-semibold text-[#202724]">Product &amp; Sizing Context</h2>
                <div className="grid grid-cols-2 gap-y-2 text-xs">
                  <div className="text-[#68736F]">Product</div>
                  <div className="font-medium text-[#202724]">{data.product.name} ({data.product.sku})</div>
                  <div className="text-[#68736F]">Category</div>
                  <div className="font-medium text-[#202724]">{data.product.category} / {data.product.sub_category}</div>
                  <div className="text-[#68736F]">Ordered Size</div>
                  <div className="font-medium text-[#202724]">{data.product.ordered_size}</div>
                  <div className="text-[#68736F]">Fit Guidance</div>
                  <div className="font-medium text-[#202724]">{data.product.fit_notes}</div>
                </div>
              </div>
            </div>

            {/* Text Intelligence & Feature Contributions */}
            <div className="grid lg:grid-cols-2 gap-6">
              <div className="bg-white border border-[#DCE5E1] rounded-lg p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-lg font-semibold text-[#202724]">Multilingual Text Intelligence</h2>
                  <span className="rounded bg-[#F1F6F4] border border-[#DCE5E1] px-2.5 py-0.5 text-[11px] font-medium text-[#202724]">
                    {data.text_intelligence.detected_language}
                  </span>
                </div>
                <div className="space-y-2 text-xs">
                  <div>
                    <div className="text-[#68736F] font-medium">Original Customer Explanation:</div>
                    <div className="mt-1 p-3 rounded bg-[#F1F6F4] border border-[#DCE5E1] text-[#202724]">
                      &ldquo;{data.text_intelligence.original_text}&rdquo;
                    </div>
                  </div>
                  <div>
                    <div className="text-[#68736F] font-medium">Normalized Text:</div>
                    <div className="mt-1 p-2.5 rounded bg-[#F1F6F4] border border-[#DCE5E1] text-[#68736F] font-mono text-[11px]">
                      {data.text_intelligence.normalized_text}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <span className="px-2.5 py-1 rounded bg-[#D9B061]/20 text-[#202724] font-medium">
                      Category: {data.text_intelligence.predicted_grievance.replace(/_/g, " ")}
                    </span>
                    {data.text_intelligence.fit_direction !== "none" && (
                      <span className="px-2.5 py-1 rounded bg-[#647F91]/15 text-[#202724] font-medium">
                        Fit Direction: {data.text_intelligence.fit_direction.replace(/_/g, " ")}
                      </span>
                    )}
                    {data.text_intelligence.is_short_or_ambiguous && (
                      <span className="px-2.5 py-1 rounded bg-[#C58A32]/15 text-[#C58A32] font-medium">
                        Short / Ambiguous Text
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-white border border-[#DCE5E1] rounded-lg p-5 space-y-4">
                <h2 className="font-serif text-lg font-semibold text-[#202724]">Feature Contributions (Log-Odds)</h2>
                <div className="space-y-2.5">
                  {data.decision_engine.feature_contributions.map((fc) => {
                    const widthPct = Math.min(100, Math.abs(fc.contribution) * 65);
                    const isRisk = fc.contribution > 0;
                    return (
                      <div key={fc.feature} className="space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span className="text-[#202724] font-medium">{fc.label}</span>
                          <span className={isRisk ? "text-[#C65353] font-semibold" : "text-[#25845A] font-semibold"}>
                            {isRisk ? "+" : ""}{fc.contribution.toFixed(2)}
                          </span>
                        </div>
                        <div className="h-2 w-full bg-[#F1F6F4] rounded overflow-hidden">
                          <div
                            className={`h-full ${isRisk ? "bg-[#C65353]" : "bg-[#25845A]"}`}
                            style={{ width: `${Math.max(6, widthPct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Evidence For & Against Fraud + Resolution Message */}
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="bg-white border border-[#DCE5E1] rounded-lg p-5 space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#C65353]">
                  Contributing Risk Signals
                </h3>
                <ul className="space-y-1.5 text-xs text-[#68736F] list-disc pl-4">
                  {data.decision_engine.risk_factors.length ? (
                    data.decision_engine.risk_factors.map((r, i) => <li key={i}>{r}</li>)
                  ) : (
                    <li>No elevated risk signals triggered.</li>
                  )}
                </ul>
              </div>

              <div className="bg-white border border-[#DCE5E1] rounded-lg p-5 space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#25845A]">
                  Reasons Against Fraud Conclusion
                </h3>
                <ul className="space-y-1.5 text-xs text-[#68736F] list-disc pl-4">
                  {data.decision_engine.genuine_factors.map((g, i) => (
                    <li key={i}>{g}</li>
                  ))}
                </ul>
              </div>

              <div className="bg-white border border-[#DCE5E1] rounded-lg p-5 space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#B0883D] flex items-center gap-1.5">
                  <MessageSquare className="h-3.5 w-3.5" />
                  Suggested Customer Resolution
                </h3>
                <p className="text-xs text-[#202724] leading-relaxed bg-[#F1F6F4] border border-[#DCE5E1] rounded p-3">
                  {data.decision_engine.suggested_resolution_message}
                </p>
              </div>
            </div>

            {/* Limitations Warning */}
            <div className="rounded-lg border border-[#C58A32]/35 bg-[#C58A32]/10 p-4 flex items-start gap-3 text-xs text-[#202724]">
              <AlertTriangle className="h-4 w-4 text-[#C58A32] shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">Model Limitations &amp; Fair-Decision Guardrails</div>
                <ul className="mt-1 list-disc pl-4 space-y-0.5 text-[#68736F]">
                  {data.decision_engine.limitations_warnings.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Human Review Workspace */}
            <div className="bg-white border border-[#DCE5E1] rounded-lg p-5 space-y-4">
              <h2 className="font-serif text-xl font-semibold text-[#202724]">Human-in-the-Loop Review &amp; Override</h2>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={2}
                placeholder="Optional analyst review note for audit log..."
                className="w-full rounded-md border border-[#DCE5E1] p-2.5 text-xs text-[#202724] focus:outline-none focus:ring-2 focus:ring-[#D9B061]"
              />
              <div className="flex flex-wrap gap-2.5">
                <button
                  disabled={submitting}
                  onClick={() => handleReview("approve")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#25845A] text-white text-xs font-semibold hover:opacity-90 disabled:opacity-50"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Approve Return
                </button>
                <button
                  disabled={submitting}
                  onClick={() => handleReview("inspect")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#C58A32] text-white text-xs font-semibold hover:opacity-90 disabled:opacity-50"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Send for Inspection
                </button>
                <button
                  disabled={submitting}
                  onClick={() => handleReview("escalate")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#C65353] text-white text-xs font-semibold hover:opacity-90 disabled:opacity-50"
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Escalate for Specialist Review
                </button>
                <button
                  disabled={submitting}
                  onClick={() => handleReview("mark_genuine")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#25845A]/40 bg-[#25845A]/10 text-[#25845A] text-xs font-semibold hover:bg-[#25845A]/20 disabled:opacity-50"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Mark as Genuine
                </button>
                <button
                  disabled={submitting}
                  onClick={() => handleReview("mark_abusive")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#C65353]/40 bg-[#C65353]/10 text-[#C65353] text-xs font-semibold hover:bg-[#C65353]/20 disabled:opacity-50"
                >
                  Mark as Potentially Abusive
                </button>
              </div>

              {data.reviews.length > 0 && (
                <div className="pt-3 border-t border-[#DCE5E1] space-y-2">
                  <div className="text-xs font-semibold text-[#68736F]">Review Audit History</div>
                  {data.reviews.map((rev) => (
                    <div key={rev.id} className="text-xs bg-[#F1F6F4] border border-[#DCE5E1] rounded p-2.5 flex flex-wrap justify-between gap-2">
                      <div>
                        <span className="font-semibold text-[#202724]">{rev.reviewer_name}</span> set{" "}
                        <span className="font-semibold text-[#202724]">{rev.final_human_decision}</span>{" "}
                        {rev.is_override && <span className="text-[#B0883D] font-semibold">(Override)</span>}
                        {rev.review_note && <span className="text-[#68736F]"> — {rev.review_note}</span>}
                      </div>
                      <span className="text-[#68736F]">{rev.created_at.slice(0, 19).replace("T", " ")}</span>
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
