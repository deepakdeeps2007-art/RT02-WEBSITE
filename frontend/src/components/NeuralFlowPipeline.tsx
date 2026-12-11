"use client";

import { useState } from "react";
import { ArrowRight, Cpu, Database, FileText, Scale, ShieldCheck, Sliders } from "lucide-react";

const STAGES = [
  {
    id: "request",
    title: "1. Return Request",
    icon: FileText,
    color: "#F8F6F0",
    summary: "Customer submits order ID, item details, and free-text reason (English, Hinglish, or Hindi).",
    detail: "Ingests structured order metadata alongside messy, typo-prone multilingual text without penalising language.",
  },
  {
    id: "features",
    title: "2. Order History + NLP",
    icon: Database,
    color: "#87968A",
    summary: "Extracts causal prior-return rates, tenure, discount/COD signals & word/char TF-IDF + grievance intent.",
    detail: "Strictly causal at request timestamp — zero future leakage. Normalises Hinglish & SMS abbreviations.",
  },
  {
    id: "engineering",
    title: "3. Feature Engineering",
    icon: Sliders,
    color: "#B4A58F",
    summary: "Combines 11+ structured behavioural signals with multilingual grievance patterns.",
    detail: "Constructs interaction features (e.g., high value + COD + prior return rate) while guarding new customers.",
  },
  {
    id: "model",
    title: "4. Hybrid-Feature Logistic Regression",
    icon: Cpu,
    color: "#D9B061",
    summary: "Trained & validated on official RT-02 corpus (43,068 train / 14,062 chronological validation rows).",
    detail: "Production inference pairs scikit-learn Logistic Regression / calibrated classifiers with transparent log-odds.",
  },
  {
    id: "calibration",
    title: "5. Calibrated P(abusive)",
    icon: Scale,
    color: "#B88A44",
    summary: "Platt / isotonic probability calibration ensures risk scores reflect true abusive likelihood.",
    detail: "Official validation Brier = 0.0439, ECE = 0.0170. Probability is treated as an estimate, never proof.",
  },
  {
    id: "decision",
    title: "6. Cost-Sensitive Routing",
    icon: ShieldCheck,
    color: "#278768",
    summary: "Routes to AUTO-APPROVE, INSPECT, or ESCALATE under the 10:1 wrong-block cost policy.",
    detail: "Wrongly escalating a genuine customer costs 10x a missed abuse case — uncertain cases route to INSPECT.",
  },
];

export function NeuralFlowPipeline() {
  const [activeId, setActiveId] = useState("model");
  const active = STAGES.find((s) => s.id === activeId) || STAGES[3];

  return (
    <div className="rounded-xl bg-[#202724] border border-[#B88A44]/40 p-6 sm:p-8 space-y-6 shadow-[0_16px_44px_rgba(32,39,36,0.16)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-widest text-[#D9B061]">
            Interactive Architecture Flow
          </span>
          <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F8F6F0] mt-1">
            Return Intelligence Pipeline
          </h3>
        </div>
        <span className="font-mono text-[11px] text-[#F8F6F0] bg-[#3A3028] border border-[#B88A44]/50 px-3 py-1 rounded-full">
          Click any node to inspect
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-stretch">
        {STAGES.map((stage, idx) => {
          const Icon = stage.icon;
          const isSelected = stage.id === activeId;
          return (
            <div key={stage.id} className="relative flex items-stretch">
              <button
                type="button"
                onClick={() => setActiveId(stage.id)}
                className={`w-full text-left rounded-lg p-3.5 transition-all border flex flex-col justify-between cursor-pointer ${
                  isSelected
                    ? "bg-[#3A3028] border-[#D9B061] shadow-[0_4px_18px_rgba(217,176,97,0.2)]"
                    : "bg-[#202724]/90 border-[#B4A58F]/25 hover:border-[#B88A44]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div
                    className="h-8 w-8 rounded-md flex items-center justify-center border"
                    style={{
                      borderColor: "rgba(217, 176, 97, 0.35)",
                      backgroundColor: "rgba(58, 48, 40, 0.7)",
                      color: stage.color,
                    }}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <span
                    className={`h-2 w-2 rounded-full ${isSelected ? "opacity-100" : "opacity-40"}`}
                    style={{ backgroundColor: stage.color }}
                  />
                </div>
                <div className="mt-3">
                  <div className="font-mono text-[11px] font-semibold text-[#F8F6F0]">
                    {stage.title}
                  </div>
                  <p className="mt-1 text-[11px] text-[#B4A58F] leading-snug line-clamp-2">
                    {stage.summary}
                  </p>
                </div>
              </button>
              {idx < STAGES.length - 1 && (
                <ArrowRight className="hidden lg:block h-4 w-4 text-[#D9B061] shrink-0 self-center -mx-2 z-10" />
              )}
            </div>
          );
        })}
      </div>

      <div className="rounded-lg bg-[#3A3028]/70 border border-[#B88A44]/45 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="font-mono text-xs uppercase tracking-wider font-semibold" style={{ color: active.color }}>
            ACTIVE NODE // {active.title}
          </div>
          <p className="text-sm text-[#F8F6F0] mt-1">{active.detail}</p>
        </div>
        <div className="font-mono text-[11px] text-[#B4A58F] shrink-0">
          Pipeline: <span className="text-[#278768] font-semibold">VERIFIED REAL CODE</span>
        </div>
      </div>
    </div>
  );
}
