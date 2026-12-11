"use client";

import { useState } from "react";
import { ArrowDown, ArrowRight, BrainCircuit, Cpu, Database, FileText, Scale, ShieldCheck } from "lucide-react";

const STAGES = [
  {
    id: "input",
    title: "1. Customer Return Request",
    tag: "INGESTION",
    accent: "#00E5FF",
    icon: FileText,
    summary: "Captures order value, payment method, discount, delivery timing, product SKU, and raw free-text explanation.",
    detail: "No product images exist in RT-02. Every request enters with both structured transaction metadata and unstructured customer text.",
  },
  {
    id: "nlp",
    title: "2. Order History + Multilingual NLP",
    tag: "CAUSAL + TEXT",
    accent: "#2675FF",
    icon: Database,
    summary: "Constructs strictly causal prior-return counts alongside English, Hinglish & Hindi word/char TF-IDF n-grams.",
    detail: "Temporal causality guarantees zero future leakage. Customer language is excluded from risk weights so Hinglish/Hindi speakers are never penalized.",
  },
  {
    id: "features",
    title: "3. Feature Engineering & Guardrails",
    tag: "FAIRNESS-BY-DESIGN",
    accent: "#8B5CF6",
    icon: Cpu,
    summary: "Combines 41 causal/product/size-chart features with text-signal indicators while excluding tenure & language proxies.",
    detail: "Removing customer_tenure_days reduced new-vs-established disparity from 2.56x to 1.05x on chronological validation.",
  },
  {
    id: "model",
    title: "4. Hybrid ML Ensemble",
    tag: "LOGREG + HGBDT",
    accent: "#A855F7",
    icon: BrainCircuit,
    summary: "Blends TF-IDF + Structured LogisticRegression with HistGradientBoostingClassifier trained on out-of-fold text risk.",
    detail: "Official RT-02 pipeline (v3.0-official-hybrid) trained on 43,068 Saffron Retail rows; local API runs v2.0-hybrid-logreg with log-odds attribution.",
  },
  {
    id: "calibration",
    title: "5. Calibrated P(abusive)",
    tag: "ISOTONIC / PLATT",
    accent: "#EC4899",
    icon: Scale,
    summary: "Calibrates raw ensemble scores on a separate chronological holdout so confidence reflects true empirical risk.",
    detail: "Achieves Brier score 0.0439 and ECE 0.0170 on 14,062 chronological validation rows (Apr–Jun 2026).",
  },
  {
    id: "routing",
    title: "6. Cost-Sensitive 3-Way Router",
    tag: "10:1 COST POLICY",
    accent: "#20C997",
    icon: ShieldCheck,
    summary: "Routes to AUTO-APPROVE, INSPECT, or ESCALATE under the 10:1 wrong-block to missed-fraud cost matrix.",
    detail: "Never auto-accuses on a single signal; uncertain or high-risk cases route to human specialist review with full audit logging.",
  },
];

export function NeuralFlowPipeline() {
  const [selected, setSelected] = useState(STAGES[0]);

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {STAGES.map((st, idx) => {
          const Icon = st.icon;
          const active = selected.id === st.id;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => setSelected(st)}
              className={`text-left rounded-lg p-4 transition-all border ${
                active
                  ? "bg-[#172238] border-[#00E5FF] shadow-[0_0_24px_rgba(0,229,255,0.16)]"
                  : "bg-[#111B2C]/90 border-[#00E5FF]/15 hover:border-[#00E5FF]/40"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span
                  className="font-mono text-[10px] font-semibold px-2 py-0.5 rounded border"
                  style={{
                    color: st.accent,
                    borderColor: `${st.accent}55`,
                    backgroundColor: `${st.accent}15`,
                  }}
                >
                  {st.tag}
                </span>
                <Icon className="h-4 w-4" style={{ color: st.accent }} />
              </div>
              <div className="font-display text-sm font-semibold text-[#F8FAFC] flex items-center justify-between">
                <span>{st.title}</span>
                {idx < STAGES.length - 1 && (
                  <ArrowRight className="h-3.5 w-3.5 text-[#00E5FF]/60 hidden lg:inline" />
                )}
              </div>
              <p className="mt-1.5 text-xs text-[#94A3B8] leading-relaxed">{st.summary}</p>
            </button>
          );
        })}
      </div>

      {/* Selected Node Technical Inspector */}
      <div className="neural-panel rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-l-4" style={{ borderLeftColor: selected.accent }}>
        <div className="space-y-1">
          <div className="flex items-center gap-2 font-mono text-xs" style={{ color: selected.accent }}>
            <ArrowDown className="h-3.5 w-3.5" />
            <span>ACTIVE NODE // {selected.title.toUpperCase()}</span>
          </div>
          <p className="text-sm text-[#F8FAFC]">{selected.detail}</p>
        </div>
        <span className="shrink-0 font-mono text-[11px] text-[#94A3B8] bg-[#060810] border border-[#00E5FF]/20 px-3 py-1.5 rounded">
          Click any node to inspect
        </span>
      </div>
    </div>
  );
}
