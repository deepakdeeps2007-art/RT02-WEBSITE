"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BrainCircuit } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { DecisionBadge } from "@/components/DecisionBadge";
import { apiFetch } from "@/lib/api";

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
    recommended_checks: string[];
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
  const [notes, setNotes] = useState("");
  const [result, setResult] = useState<AdhocResponse | null>(null);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    apiFetch<{ scenarios: DemoScenario[] }>("/api/demo-scenarios")
      .then((res) => setScenarios(res.scenarios))
      .catch(() => {});
  }, []);

  const runAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    setRunning(true);
    try {
      const res = await apiFetch<AdhocResponse>("/api/returns/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          order_value: Number(orderValue),
          category,
          discount_pct: Number(discountPct),
          delivery_days: Number(deliveryDays),
          customer_tenure_days: Number(tenureDays),
          prior_return_rate: Number(priorReturnRate),
          prior_return_count: Number(priorReturnCount),
          payment_method: paymentMethod,
          reason_text: reasonText,
        }),
      });
      setResult(res);
    } finally {
      setRunning(false);
    }
  };

  return (
    <AppShell
      title="Return Analysis & Live Inference"
      subtitle="Inspect demo scenarios or evaluate any multilingual return request in real time"
    >
      <div className="space-y-6">
        {/* 4 Demo Scenarios */}
        <div className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[#202724]">
            Demonstration Scenarios (Synthetic Illustrative Records)
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            {scenarios.map((sc) => (
              <Link
                key={sc.request_code}
                href={`/returns/${sc.request_code}`}
                className="bg-white border border-[#DCE5E1] rounded-lg p-4 hover:border-[#D9B061] transition-colors flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#B0883D]">{sc.demo_scenario}</span>
                    <DecisionBadge decision={sc.decision} />
                  </div>
                  <div className="text-xs font-medium text-[#202724]">
                    {sc.product_name} · ₹{sc.order_value.toLocaleString()}
                  </div>
                  <p className="text-xs text-[#68736F] italic">&ldquo;{sc.reason_text}&rdquo;</p>
                </div>
                <div className="flex items-center justify-between text-xs text-[#68736F] pt-2 border-t border-[#DCE5E1]">
                  <span>Risk Score: {sc.risk_score.toFixed(1)}/100</span>
                  <span className="inline-flex items-center gap-1 text-[#202724] font-semibold">
                    Inspect Full Analysis <ArrowRight className="h-3.5 w-3.5 text-[#D9B061]" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Live Ad-Hoc Inference Form */}
        <div className="bg-white border border-[#DCE5E1] rounded-lg p-6 space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <BrainCircuit className="h-5 w-5 text-[#D9B061]" />
              <h2 className="font-serif text-xl font-semibold text-[#202724]">Live Return-Risk Analysis Form</h2>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_COMPLAINTS.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => setReasonText(s.text)}
                  className="px-2.5 py-1 rounded border border-[#DCE5E1] bg-[#F1F6F4] text-[11px] font-medium text-[#202724] hover:border-[#D9B061]"
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={runAnalysis} className="grid md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#68736F] mb-1">Customer ID</label>
              <input
                type="text"
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="w-full rounded-md border border-[#DCE5E1] px-3 py-2 text-xs text-[#202724]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#68736F] mb-1">Customer Tenure (Days)</label>
              <input
                type="number"
                value={tenureDays}
                onChange={(e) => setTenureDays(Number(e.target.value))}
                className="w-full rounded-md border border-[#DCE5E1] px-3 py-2 text-xs text-[#202724]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#68736F] mb-1">Previous Return Count</label>
              <input
                type="number"
                value={priorReturnCount}
                onChange={(e) => setPriorReturnCount(Number(e.target.value))}
                className="w-full rounded-md border border-[#DCE5E1] px-3 py-2 text-xs text-[#202724]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#68736F] mb-1">Historical Return Rate (0–1)</label>
              <input
                type="number"
                step="0.05"
                min="0"
                max="1"
                value={priorReturnRate}
                onChange={(e) => setPriorReturnRate(Number(e.target.value))}
                className="w-full rounded-md border border-[#DCE5E1] px-3 py-2 text-xs text-[#202724]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#68736F] mb-1">Order ID</label>
              <input
                type="text"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                className="w-full rounded-md border border-[#DCE5E1] px-3 py-2 text-xs text-[#202724]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#68736F] mb-1">Product Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-md border border-[#DCE5E1] px-3 py-2 text-xs bg-white text-[#202724]"
              >
                <option value="Apparel">Apparel</option>
                <option value="Ethnic Wear">Ethnic Wear</option>
                <option value="Footwear">Footwear</option>
                <option value="Outerwear">Outerwear</option>
                <option value="Accessories">Accessories</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#68736F] mb-1">Order Value (₹)</label>
              <input
                type="number"
                value={orderValue}
                onChange={(e) => setOrderValue(Number(e.target.value))}
                className="w-full rounded-md border border-[#DCE5E1] px-3 py-2 text-xs text-[#202724]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#68736F] mb-1">Payment Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full rounded-md border border-[#DCE5E1] px-3 py-2 text-xs bg-white text-[#202724]"
              >
                <option value="UPI">UPI</option>
                <option value="Card">Card</option>
                <option value="COD">COD</option>
                <option value="NetBanking">NetBanking</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#68736F] mb-1">Discount (%)</label>
              <input
                type="number"
                min="0"
                max="90"
                value={discountPct}
                onChange={(e) => setDiscountPct(Number(e.target.value))}
                className="w-full rounded-md border border-[#DCE5E1] px-3 py-2 text-xs text-[#202724]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#68736F] mb-1">Delivery Time (Days)</label>
              <input
                type="number"
                min="1"
                max="30"
                value={deliveryDays}
                onChange={(e) => setDeliveryDays(Number(e.target.value))}
                className="w-full rounded-md border border-[#DCE5E1] px-3 py-2 text-xs text-[#202724]"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-[#68736F] mb-1">Optional Analyst Notes</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Internal context (not sent to risk model)"
                className="w-full rounded-md border border-[#DCE5E1] px-3 py-2 text-xs text-[#202724]"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs font-medium text-[#68736F] mb-1">
                Customer Return Reason (English, Hinglish, or Transliterated Hindi)
              </label>
              <input
                type="text"
                required
                value={reasonText}
                onChange={(e) => setReasonText(e.target.value)}
                className="w-full rounded-md border border-[#DCE5E1] px-3 py-2 text-xs text-[#202724]"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={running}
                className="w-full px-4 py-2 rounded-md bg-[#D9B061] text-[#202724] text-xs font-semibold hover:bg-[#c99e4e] disabled:opacity-50"
              >
                {running ? "Analyzing..." : "Run AI Decision Engine"}
              </button>
            </div>
          </form>

          {result && (
            <div className="mt-4 p-5 rounded-lg bg-[#F1F6F4] border border-[#DCE5E1] space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3 flex-wrap">
                  <DecisionBadge decision={result.prediction.decision} />
                  <span className="font-semibold text-[#202724]">Risk Score: {result.prediction.risk_score}/100</span>
                  <span className="text-[#68736F]">
                    Calibrated Prob: {(result.prediction.calibrated_probability * 100).toFixed(1)}% · Confidence: {result.prediction.confidence_score}%
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded bg-white border border-[#DCE5E1] text-[#202724] font-medium">
                  {result.text_intelligence.detected_language} · {result.text_intelligence.predicted_grievance.replace(/_/g, " ")}
                </span>
              </div>
              <p className="text-[#202724] font-medium">{result.prediction.explanation_summary}</p>
              <div className="grid md:grid-cols-2 gap-3 pt-1">
                <div className="bg-white border border-[#DCE5E1] rounded p-3">
                  <div className="font-semibold text-[#25845A] mb-1">Genuine / Protective Signals</div>
                  <ul className="list-disc pl-4 space-y-0.5 text-[#68736F]">
                    {result.prediction.genuine_factors.map((g, i) => <li key={i}>{g}</li>)}
                  </ul>
                </div>
                <div className="bg-white border border-[#DCE5E1] rounded p-3">
                  <div className="font-semibold text-[#C65353] mb-1">Risk / Verification Signals</div>
                  <ul className="list-disc pl-4 space-y-0.5 text-[#68736F]">
                    {result.prediction.risk_factors.length ? result.prediction.risk_factors.map((r, i) => <li key={i}>{r}</li>) : <li>None triggered</li>}
                  </ul>
                </div>
              </div>
              <div className="text-[#68736F]">
                <strong className="text-[#202724]">Suggested Resolution:</strong> {result.prediction.suggested_resolution_message}
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
