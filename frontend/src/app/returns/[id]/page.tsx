"use client";

import dynamic from "next/dynamic";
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

const EvidenceGraph3D = dynamic(
  () => import("@/components/three/EvidenceGraph3D").then((m) => m.EvidenceGraph3D),
  { ssr: false }
);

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
      title={`RETURN INVESTIGATION // ${id}`}
      subtitle="3D evidence constellation, calibrated P(abusive) risk gauge, explainable log-odds & human review"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/returns"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-[#B7A9C8] hover:text-[#FF2BD6]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Return Scanner
          </Link>
          {data?.is_demo && (
            <span className="font-mono text-[11px] px-3 py-1 rounded bg-[#FF2BD6]/15 border border-[#FF2BD6]/40 text-[#EDE7FF]">
              DEMO SCENARIO: {data.demo_scenario || data.request_code}
            </span>
          )}
        </div>

        {error && (
          <div className="rounded-lg border border-[#FF426D]/40 bg-[#FF426D]/10 p-4 text-xs text-[#FF426D]">
            {error}
          </div>
        )}

        {loading || !data ? (
          <div className="h-64 rounded-xl bg-[#130D20] border border-[#FF2BD6]/20 animate-pulse" />
        ) : (
          <>
            {/* 3D Evidence Constellation */}
            <EvidenceGraph3D
              requestCode={data.request_code}
              decision={data.effective_decision}
              confidenceScore={data.decision_engine.calibrated_probability}
              customerTenureDays={data.customer.tenure_days}
              priorOrdersCount={data.customer.prior_order_count}
              priorReturnRate={data.customer.prior_return_rate}
              orderValue={data.order.order_value}
              category={data.product.category}
              reasonText={data.text_intelligence.original_text}
            />

            {/* Top Decision + Risk Intelligence Panel */}
            <div className="grid lg:grid-cols-12 gap-6">
              <div className="lg:col-span-4">
                <RiskGauge
                  probability={data.decision_engine.calibrated_probability}
                  decision={data.effective_decision}
                />
              </div>

              <div className="lg:col-span-8 neural-panel rounded-xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-[#B7A9C8]">OPERATIONAL DECISION:</span>
                    <DecisionBadge decision={data.effective_decision} />
                  </div>
                  <span className="font-mono text-[11px] text-[#B026FF]">
                    Model: {data.decision_engine.model_version || "v2.0-hybrid-logreg"} · Risk{" "}
                    {data.decision_engine.risk_score.toFixed(1)}/100
                  </span>
                </div>

                <p className="text-sm text-[#F8F5FF] leading-relaxed">
                  {data.decision_engine.explanation_summary}
                </p>

                <div className="grid sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-lg bg-[#090611] border border-[#32E6A1]/30 space-y-1.5">
                    <div className="font-mono text-[10px] uppercase text-[#32E6A1]">Genuine Grievance Indicators</div>
                    {data.decision_engine.genuine_factors.length === 0 ? (
                      <div className="text-[#766B87]">None detected</div>
                    ) : (
                      data.decision_engine.genuine_factors.map((f, i) => (
                        <div key={i} className="text-[#F8F5FF] flex items-start gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#32E6A1] shrink-0 mt-0.5" />
                          <span>{f}</span>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="p-3.5 rounded-lg bg-[#090611] border border-[#FF426D]/30 space-y-1.5">
                    <div className="font-mono text-[10px] uppercase text-[#FF426D]">Risk Contributing Signals</div>
                    {data.decision_engine.risk_factors.length === 0 ? (
                      <div className="text-[#766B87]">No elevated risk signals</div>
                    ) : (
                      data.decision_engine.risk_factors.map((f, i) => (
                        <div key={i} className="text-[#F8F5FF] flex items-start gap-1.5">
                          <AlertTriangle className="h-3.5 w-3.5 text-[#FFB547] shrink-0 mt-0.5" />
                          <span>{f}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Customer, Product, and Text Intelligence */}
            <div className="grid lg:grid-cols-3 gap-5">
              <div className="neural-panel rounded-xl p-5 space-y-3 text-xs">
                <h3 className="font-display text-base font-semibold text-[#F8F5FF]">Customer Context</h3>
                <InfoRow label="Customer ID" value={data.customer.external_id} mono />
                <InfoRow label="Tenure" value={`${data.customer.tenure_days} days (${data.customer.segment})`} />
                <InfoRow label="Prior Orders" value={String(data.customer.prior_order_count)} mono />
                <InfoRow
                  label="Prior Returns"
                  value={`${data.customer.prior_return_count} (${(data.customer.prior_return_rate * 100).toFixed(0)}%)`}
                  mono
                />
              </div>

              <div className="neural-panel rounded-xl p-5 space-y-3 text-xs">
                <h3 className="font-display text-base font-semibold text-[#F8F5FF]">Order &amp; Product</h3>
                <InfoRow label="Product" value={`${data.product.name} (${data.product.sku})`} />
                <InfoRow label="Category" value={`${data.product.category} / ${data.product.sub_category}`} />
                <InfoRow label="Order Value" value={`₹${data.order.order_value.toLocaleString()}`} mono />
                <InfoRow
                  label="Payment / Delivery"
                  value={`${data.order.payment_method} · ${data.order.delivery_days}d · Size ${data.product.ordered_size}`}
                />
              </div>

              <div className="neural-panel rounded-xl p-5 space-y-3 text-xs">
                <h3 className="font-display text-base font-semibold text-[#F8F5FF]">Multilingual NLP</h3>
                <div className="p-3 rounded bg-[#090611] border border-[#FF2BD6]/25 italic text-[#EDE7FF]">
                  &ldquo;{data.text_intelligence.original_text}&rdquo;
                </div>
                <InfoRow label="Language" value={data.text_intelligence.detected_language} />
                <InfoRow
                  label="Grievance Class"
                  value={data.text_intelligence.predicted_grievance.replace(/_/g, " ")}
                />
                <InfoRow label="Fit Direction" value={data.text_intelligence.fit_direction || "N/A"} />
              </div>
            </div>

            {/* Log-Odds Feature Contributions */}
            {data.decision_engine.feature_contributions.length > 0 && (
              <div className="neural-panel rounded-xl p-5 space-y-3">
                <h3 className="font-display text-base font-semibold text-[#F8F5FF]">
                  Model Feature Contributions (Log-Odds Attribution)
                </h3>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                  {data.decision_engine.feature_contributions.map((fc) => {
                    const isRisk = fc.contribution > 0;
                    return (
                      <div
                        key={fc.feature}
                        className="p-3 rounded-lg bg-[#090611] border border-[#B026FF]/25 flex items-center justify-between gap-2"
                      >
                        <div>
                          <div className="font-medium text-[#F8F5FF]">{fc.label}</div>
                          <div className="font-mono text-[10px] text-[#766B87]">value: {fc.value}</div>
                        </div>
                        <span
                          className={`font-mono font-semibold ${
                            isRisk ? "text-[#FF426D]" : "text-[#32E6A1]"
                          }`}
                        >
                          {isRisk ? "+" : ""}
                          {fc.contribution.toFixed(3)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Human Review & Audit History */}
            <div className="grid lg:grid-cols-2 gap-6">
              <div className="neural-panel rounded-xl p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-[#FF2BD6]" />
                  <h3 className="font-display text-base font-semibold text-[#F8F5FF]">
                    Human Review &amp; Override Controls
                  </h3>
                </div>
                <textarea
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Enter analyst review note (original AI recommendation is preserved separately)..."
                  className="w-full rounded-md bg-[#090611] border border-[#B026FF]/35 p-3 text-xs text-[#F8F5FF] placeholder:text-[#766B87] focus:outline-none focus:border-[#FF2BD6]"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    disabled={submitting}
                    onClick={() => handleReview("APPROVE_RETURN")}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#32E6A1]/15 border border-[#32E6A1]/45 text-xs font-semibold text-[#32E6A1] hover:bg-[#32E6A1]/25 disabled:opacity-50"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Approve Return
                  </button>
                  <button
                    disabled={submitting}
                    onClick={() => handleReview("SEND_TO_INSPECT")}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#FFB547]/15 border border-[#FFB547]/45 text-xs font-semibold text-[#FFB547] hover:bg-[#FFB547]/25 disabled:opacity-50"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Send to Inspect
                  </button>
                  <button
                    disabled={submitting}
                    onClick={() => handleReview("ESCALATE_REVIEW")}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#FF426D]/15 border border-[#FF426D]/45 text-xs font-semibold text-[#FF426D] hover:bg-[#FF426D]/25 disabled:opacity-50"
                  >
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Escalate
                  </button>
                </div>
                {toast && <div className="text-xs font-mono text-[#32E6A1]">{toast}</div>}
              </div>

              <div className="neural-panel rounded-xl p-5 space-y-3">
                <h3 className="font-display text-base font-semibold text-[#F8F5FF]">Audit &amp; Review History</h3>
                {data.reviews.length === 0 ? (
                  <p className="text-xs text-[#766B87]">No manual reviews logged yet for this request.</p>
                ) : (
                  <div className="space-y-2 text-xs">
                    {data.reviews.map((r) => (
                      <div key={r.id} className="p-3 rounded-lg bg-[#090611] border border-[#B026FF]/25 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-semibold text-[#FF2BD6]">
                            {r.final_human_decision} {r.is_override ? "(OVERRIDE)" : ""}
                          </span>
                          <span className="font-mono text-[#766B87]">{r.created_at.slice(0, 19).replace("T", " ")}</span>
                        </div>
                        <div className="text-[#B7A9C8]">{r.review_note}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}

function InfoRow({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex justify-between gap-2 py-1 border-b border-white/5">
      <span className="text-[#B7A9C8]">{label}</span>
      <span className={`text-right text-[#F8F5FF] ${mono ? "font-mono" : ""}`}>{value}</span>
    </div>
  );
}
