"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BrainCircuit } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { DecisionBadge } from "@/components/DecisionBadge";
import { RiskGauge } from "@/components/RiskGauge";
import { apiFetch } from "@/lib/api";

const FeatureSpace3D = dynamic(
  () => import("@/components/three/FeatureSpace3D").then((m) => m.FeatureSpace3D),
  { ssr: false }
);

interface DemoScenario {
  request_code: string;
  demo_scenario: string;
  product_name: string;
  order_value: number;
  reason_text: string;
  risk_score: number;
  decision: string;
}

interface AdhocResponse {
  is_illustrative: boolean;
  text_intelligence: {
    normalized_text: string;
    detected_language: string;
    predicted_grievance: string;
    is_short_or_ambiguous: boolean;
  };
  prediction: {
    decision: string;
    risk_score: number;
    confidence_score: number;
    calibrated_probability: number;
    explanation_summary: string;
    genuine_factors: string[];
    risk_factors: string[];
    suggested_resolution_message: string;
  };
}

const SAMPLE_COMPLAINTS = [
  { label: "English Damage", text: "The product arrived damaged with torn sleeve." },
  { label: "Hinglish Damage", text: "Kapda phata hua aaya hai sleeve ke paas." },
  { label: "Hinglish Wrong Item", text: "Mujhe galat item mila hai, alag colour bheja." },
  { label: "Fit Issue", text: "Size is too tight. It does not fit properly." },
  { label: "Ambiguous", text: "Return karna hai, not good." },
];

export default function AnalysisWorkbenchPage() {
  const [scenarios, setScenarios] = useState<DemoScenario[]>([]);
  const [customerId, setCustomerId] = useState("CUST-LIVE-001");
  const [orderId, setOrderId] = useState("ORD-LIVE-8821");
  const [category, setCategory] = useState("Apparel");
  const [orderValue, setOrderValue] = useState(1499);
  const [discountPct, setDiscountPct] = useState(10);
  const [deliveryDays, setDeliveryDays] = useState(3);
  const [tenureDays, setTenureDays] = useState(20);
  const [priorReturnCount, setPriorReturnCount] = useState(0);
  const [priorReturnRate, setPriorReturnRate] = useState(0.0);
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [reasonText, setReasonText] = useState("Kapda phata hua aaya hai sleeve ke paas.");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AdhocResponse | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<{ scenarios: DemoScenario[] }>("/api/demo-scenarios")
      .then((res) => setScenarios(res.scenarios))
      .catch(() => {});
  }, []);

  const runAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch<AdhocResponse>("/api/returns/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_id: customerId,
          order_id: orderId,
          category,
          order_value: Number(orderValue),
          discount_pct: Number(discountPct),
          delivery_days: Number(deliveryDays),
          customer_tenure_days: Number(tenureDays),
          prior_return_count: Number(priorReturnCount),
          prior_return_rate: Number(priorReturnRate),
          payment_method: paymentMethod,
          reason_text: reasonText,
        }),
      });
      setResult(res);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  const scenarioPoints = scenarios.map((s) => ({
    id: s.request_code,
    label: s.request_code,
    orderValue: s.order_value,
    returnRate: s.decision === "ESCALATE" ? 0.65 : s.decision === "INSPECT" ? 0.25 : 0.08,
    riskPct: s.risk_score,
    decision: s.decision,
    explanation: s.reason_text,
  }));

  const livePoint = result
    ? {
        id: "LIVE_INPUT",
        label: "Live Query",
        orderValue: Number(orderValue),
        returnRate: Number(priorReturnRate),
        riskPct: result.prediction.calibrated_probability * 100,
        decision: result.prediction.decision,
        explanation: result.prediction.explanation_summary,
      }
    : null;

  return (
    <AppShell
      title="LIVE ANALYSIS // 3D FEATURE MANIFOLD"
      subtitle="Run real-time calibrated ML inference & inspect feature-space coordinates in 3D"
    >
      <div className="space-y-6">
        <FeatureSpace3D currentPoint={livePoint} scenarios={scenarioPoints} />

        {/* 4 Demo Scenarios */}
        <div className="neural-panel rounded-xl p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#F8F5FF]">4 Judge Demonstration Scenarios</h2>
              <p className="text-xs text-[#B7A9C8]">
                Pre-seeded synthetic cases routed through the live calibrated ML model.
              </p>
            </div>
            <span className="font-mono text-[10px] px-2.5 py-1 rounded bg-[#FF2BD6]/15 border border-[#FF2BD6]/40 text-[#EDE7FF]">
              REAL INFERENCE OUTPUTS
            </span>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-3">
            {scenarios.map((s) => (
              <Link
                key={s.request_code}
                href={`/returns/${s.request_code}`}
                className="p-3.5 rounded-lg bg-[#090611] border border-[#B026FF]/30 hover:border-[#FF2BD6] transition-all flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono text-[11px] font-bold text-[#FF2BD6]">{s.request_code}</span>
                    <DecisionBadge decision={s.decision} />
                  </div>
                  <div className="text-xs font-semibold text-[#F8F5FF] mt-1">{s.demo_scenario}</div>
                  <p className="text-[11px] text-[#B7A9C8] mt-1 line-clamp-2 italic">&ldquo;{s.reason_text}&rdquo;</p>
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono text-[#766B87] pt-1 border-t border-white/5">
                  <span>₹{s.order_value.toLocaleString()}</span>
                  <span className="inline-flex items-center gap-1 text-[#FF2BD6]">
                    Inspect <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Live Return-Risk Analyzer */}
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={runAnalysis} className="lg:col-span-7 neural-panel rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <BrainCircuit className="h-5 w-5 text-[#FF2BD6]" />
              <h2 className="font-display text-lg font-semibold text-[#F8F5FF]">Live Return-Risk Analyzer</h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_COMPLAINTS.map((sc) => (
                <button
                  type="button"
                  key={sc.label}
                  onClick={() => setReasonText(sc.text)}
                  className="px-2.5 py-1 rounded bg-[#090611] border border-[#B026FF]/35 text-[11px] font-medium text-[#EDE7FF] hover:border-[#FF2BD6]"
                >
                  {sc.label}
                </button>
              ))}
            </div>

            <div className="grid sm:grid-cols-3 gap-3 text-xs">
              <InputField label="Customer ID" value={customerId} onChange={setCustomerId} />
              <InputField label="Order ID" value={orderId} onChange={setOrderId} />
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#B7A9C8] mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-md bg-[#090611] border border-[#B026FF]/35 px-2.5 py-2 text-xs text-[#F8F5FF] focus:outline-none focus:border-[#FF2BD6]"
                >
                  <option>Apparel</option>
                  <option>Ethnic Wear</option>
                  <option>Footwear</option>
                  <option>Outerwear</option>
                  <option>Accessories</option>
                </select>
              </div>
              <NumberField label="Order Value (₹)" value={orderValue} onChange={setOrderValue} />
              <NumberField label="Discount (%)" value={discountPct} onChange={setDiscountPct} />
              <NumberField label="Delivery Days" value={deliveryDays} onChange={setDeliveryDays} />
              <NumberField label="Tenure (Days)" value={tenureDays} onChange={setTenureDays} />
              <NumberField label="Prior Returns" value={priorReturnCount} onChange={setPriorReturnCount} />
              <NumberField label="Return Rate (0-1)" step="0.05" value={priorReturnRate} onChange={setPriorReturnRate} />
            </div>

            <div className="grid sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#B7A9C8] mb-1">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full rounded-md bg-[#090611] border border-[#B026FF]/35 px-2.5 py-2 text-xs text-[#F8F5FF] focus:outline-none focus:border-[#FF2BD6]"
                >
                  <option>UPI</option>
                  <option>Card</option>
                  <option>COD</option>
                  <option>Wallet</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block font-mono text-[10px] uppercase text-[#B7A9C8] mb-1">
                  Customer Complaint (English / Hinglish / Hindi)
                </label>
                <input
                  value={reasonText}
                  onChange={(e) => setReasonText(e.target.value)}
                  className="w-full rounded-md bg-[#090611] border border-[#B026FF]/35 px-3 py-2 text-xs text-[#F8F5FF] focus:outline-none focus:border-[#FF2BD6]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="cyber-glow-btn px-5 py-2.5 rounded-md text-xs font-mono font-semibold text-[#F8F5FF] disabled:opacity-50 cursor-pointer"
            >
              {loading ? "RUNNING INFERENCE..." : "RUN INFERENCE"}
            </button>
            {error && <div className="text-xs text-[#FF426D]">{error}</div>}
          </form>

          <div className="lg:col-span-5 neural-panel rounded-xl p-5 flex flex-col justify-between space-y-4">
            {!result ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-10 space-y-2">
                <BrainCircuit className="h-10 w-10 text-[#FF2BD6]/50" />
                <div className="font-display text-sm text-[#F8F5FF]">Awaiting Inference Query</div>
                <p className="text-xs text-[#B7A9C8] max-w-xs">
                  Submit the form to score live multilingual text and order signals through the calibrated pipeline.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <DecisionBadge decision={result.prediction.decision} />
                  <span className="font-mono text-xs text-[#B7A9C8]">
                    {result.text_intelligence.detected_language} ·{" "}
                    {result.text_intelligence.predicted_grievance.replace(/_/g, " ")}
                  </span>
                </div>
                <RiskGauge
                  probability={result.prediction.calibrated_probability}
                  decision={result.prediction.decision}
                />
                <p className="text-xs text-[#F8F5FF] leading-relaxed">
                  {result.prediction.explanation_summary}
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function InputField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="block font-mono text-[10px] uppercase text-[#B7A9C8] mb-1">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md bg-[#090611] border border-[#B026FF]/35 px-2.5 py-2 text-xs text-[#F8F5FF] focus:outline-none focus:border-[#FF2BD6]"
      />
    </div>
  );
}

function NumberField({
  label,
  value,
  onChange,
  step = "1",
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  step?: string;
}) {
  return (
    <div>
      <label className="block font-mono text-[10px] uppercase text-[#B7A9C8] mb-1">{label}</label>
      <input
        type="number"
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full rounded-md bg-[#090611] border border-[#B026FF]/35 px-2.5 py-2 text-xs text-[#F8F5FF] focus:outline-none focus:border-[#FF2BD6]"
      />
    </div>
  );
}
