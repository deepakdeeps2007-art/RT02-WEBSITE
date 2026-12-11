"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BrainCircuit } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { DecisionBadge } from "@/components/DecisionBadge";
import { RiskGauge } from "@/components/RiskGauge";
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
      title="NEURAL ANALYSIS // LIVE INFERENCE"
      subtitle="Inspect demonstration scenarios or run real-time multilingual return scoring"
    >
      <div className="space-y-6">
        <div className="space-y-3">
          <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
            Demonstration Scenarios (Synthetic Illustrative Records)
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            {scenarios.map((sc) => (
              <Link
                key={sc.request_code}
                href={`/returns/${sc.request_code}`}
                className="neural-panel rounded-lg p-4 transition-all flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#00E5FF]">{sc.demo_scenario}</span>
                    <DecisionBadge decision={sc.decision} />
                  </div>
                  <div className="text-xs font-medium text-[#F8FAFC]">
                    {sc.product_name} · <span className="font-mono">₹{sc.order_value.toLocaleString()}</span>
                  </div>
                  <p className="text-xs text-[#94A3B8] italic">&ldquo;{sc.reason_text}&rdquo;</p>
                </div>
                <div className="flex items-center justify-between text-xs text-[#94A3B8] pt-2 border-t border-[#00E5FF]/10">
                  <span className="font-mono">Risk Score: {sc.risk_score.toFixed(1)}/100</span>
                  <span className="inline-flex items-center gap-1 font-mono text-[#00E5FF]">
                    Inspect <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="neural-panel rounded-lg p-6 space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <BrainCircuit className="h-5 w-5 text-[#00E5FF]" />
              <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">Live Return-Risk Analyzer</h2>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_COMPLAINTS.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => setReasonText(s.text)}
                  className="px-2.5 py-1 rounded border border-[#00E5FF]/25 bg-[#090D18] font-mono text-[11px] text-[#67E8F9] hover:border-[#00E5FF]"
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={runAnalysis} className="grid md:grid-cols-4 gap-4">
            <DarkInput label="Customer ID" value={customerId} onChange={setCustomerId} />
            <DarkInput label="Customer Tenure (Days)" type="number" value={String(tenureDays)} onChange={(v) => setTenureDays(Number(v))} />
            <DarkInput label="Previous Return Count" type="number" value={String(priorReturnCount)} onChange={(v) => setPriorReturnCount(Number(v))} />
            <DarkInput label="Historical Return Rate (0–1)" type="number" step="0.05" value={String(priorReturnRate)} onChange={(v) => setPriorReturnRate(Number(v))} />
            <DarkInput label="Order ID" value={orderId} onChange={setOrderId} />
            <div>
              <label className="block font-mono text-[10px] text-[#94A3B8] uppercase mb-1">Product Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-md border border-[#00E5FF]/25 bg-[#090D18] px-3 py-2 text-xs text-[#F8FAFC]"
              >
                <option value="Apparel">Apparel</option>
                <option value="Ethnic Wear">Ethnic Wear</option>
                <option value="Footwear">Footwear</option>
                <option value="Outerwear">Outerwear</option>
                <option value="Accessories">Accessories</option>
              </select>
            </div>
            <DarkInput label="Order Value (₹)" type="number" value={String(orderValue)} onChange={(v) => setOrderValue(Number(v))} />
            <div>
              <label className="block font-mono text-[10px] text-[#94A3B8] uppercase mb-1">Payment Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full rounded-md border border-[#00E5FF]/25 bg-[#090D18] px-3 py-2 text-xs text-[#F8FAFC]"
              >
                <option value="UPI">UPI</option>
                <option value="Card">Card</option>
                <option value="COD">COD</option>
                <option value="NetBanking">NetBanking</option>
              </select>
            </div>
            <DarkInput label="Discount (%)" type="number" value={String(discountPct)} onChange={(v) => setDiscountPct(Number(v))} />
            <DarkInput label="Delivery Time (Days)" type="number" value={String(deliveryDays)} onChange={(v) => setDeliveryDays(Number(v))} />
            <div className="md:col-span-2">
              <DarkInput label="Analyst Notes (Optional)" value={notes} onChange={setNotes} placeholder="Internal context..." />
            </div>

            <div className="md:col-span-3">
              <label className="block font-mono text-[10px] text-[#94A3B8] uppercase mb-1">
                Customer Return Reason (English, Hinglish, or Transliterated Hindi)
              </label>
              <input
                type="text"
                required
                value={reasonText}
                onChange={(e) => setReasonText(e.target.value)}
                className="w-full rounded-md border border-[#00E5FF]/25 bg-[#090D18] px-3 py-2 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#00E5FF]"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={running}
                className="w-full px-4 py-2 rounded-md bg-[#00E5FF] text-[#060810] font-mono text-xs font-semibold hover:bg-[#67E8F9] disabled:opacity-50 shadow-[0_0_16px_rgba(0,229,255,0.25)]"
              >
                {running ? "ANALYZING..." : "RUN INFERENCE"}
              </button>
            </div>
          </form>

          {result && (
            <div className="mt-4 p-5 rounded-lg bg-[#090D18] border border-[#00E5FF]/30 grid lg:grid-cols-12 gap-5 items-center text-xs">
              <div className="lg:col-span-3">
                <RiskGauge probability={result.prediction.calibrated_probability} decision={result.prediction.decision} />
              </div>
              <div className="lg:col-span-9 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3 flex-wrap">
                    <DecisionBadge decision={result.prediction.decision} />
                    <span className="font-mono text-[#00E5FF] font-semibold">Risk: {result.prediction.risk_score}/100</span>
                    <span className="font-mono text-[#94A3B8]">Confidence: {result.prediction.confidence_score}%</span>
                  </div>
                  <span className="px-2.5 py-1 rounded bg-[#111B2C] border border-[#8B5CF6]/35 font-mono text-[11px] text-[#A855F7]">
                    {result.text_intelligence.detected_language} · {result.text_intelligence.predicted_grievance.replace(/_/g, " ")}
                  </span>
                </div>
                <p className="text-[#F8FAFC] font-medium">{result.prediction.explanation_summary}</p>
                <div className="grid md:grid-cols-2 gap-3">
                  <div className="bg-[#111B2C] border border-[#20C997]/25 rounded p-3">
                    <div className="font-mono text-[11px] font-semibold text-[#20C997] mb-1">GENUINE / PROTECTIVE SIGNALS</div>
                    <ul className="list-disc pl-4 space-y-0.5 text-[#94A3B8]">
                      {result.prediction.genuine_factors.map((g, i) => <li key={i}>{g}</li>)}
                    </ul>
                  </div>
                  <div className="bg-[#111B2C] border border-[#F05268]/25 rounded p-3">
                    <div className="font-mono text-[11px] font-semibold text-[#F05268] mb-1">RISK / VERIFICATION SIGNALS</div>
                    <ul className="list-disc pl-4 space-y-0.5 text-[#94A3B8]">
                      {result.prediction.risk_factors.length ? result.prediction.risk_factors.map((r, i) => <li key={i}>{r}</li>) : <li>None triggered</li>}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}

function DarkInput({
  label,
  value,
  onChange,
  type = "text",
  step,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  step?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block font-mono text-[10px] text-[#94A3B8] uppercase mb-1">{label}</label>
      <input
        type={type}
        step={step}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-[#00E5FF]/25 bg-[#090D18] px-3 py-2 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#00E5FF]"
      />
    </div>
  );
}
