"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Eye,
  PackageCheck,
  Scale,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { NeuralFlowPipeline } from "@/components/NeuralFlowPipeline";

const NeuralCore3D = dynamic(
  () => import("@/components/NeuralCore3D").then((m) => m.NeuralCore3D),
  {
    ssr: false,
    loading: () => (
      <div className="h-[340px] sm:h-[440px] w-full flex items-center justify-center">
        <div className="h-44 w-44 rounded-full border border-[#00E5FF]/30 bg-[#111B2C]/60 animate-pulse" />
      </div>
    ),
  }
);

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#060810] text-[#F8FAFC] relative overflow-x-hidden">
      <div className="fixed inset-0 cyber-grid pointer-events-none" />
      <div className="fixed inset-0 scanline-overlay pointer-events-none" />

      {/* Top Navigation */}
      <header className="sticky top-0 z-40 bg-[#090D18]/85 backdrop-blur-md border-b border-[#00E5FF]/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-md bg-[#111B2C] border border-[#00E5FF]/60 flex items-center justify-center text-[#00E5FF] shadow-[0_0_16px_rgba(0,229,255,0.25)]">
              <Cpu className="h-4 w-4" />
            </div>
            <div>
              <span className="font-display font-bold text-lg text-[#F8FAFC] tracking-wide">
                RETURNIQ
              </span>
              <span className="ml-2.5 hidden sm:inline-block font-mono text-[10px] text-[#00E5FF] bg-[#00E5FF]/10 border border-[#00E5FF]/30 px-2 py-0.5 rounded">
                ZE2K26152 · RT-02
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-[#94A3B8]">
            <Link href="/dashboard" className="hover:text-[#00E5FF] transition-colors">Dashboard</Link>
            <Link href="/returns" className="hover:text-[#00E5FF] transition-colors">Returns</Link>
            <Link href="/analysis" className="hover:text-[#00E5FF] transition-colors">Analysis</Link>
            <Link href="/fairness" className="hover:text-[#00E5FF] transition-colors">Fairness</Link>
            <Link href="/quality" className="hover:text-[#00E5FF] transition-colors">Product Quality</Link>
            <Link href="/evaluation" className="hover:text-[#00E5FF] transition-colors">Evaluation</Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <span className="hidden lg:inline-flex font-mono text-[11px] text-[#67E8F9] border border-[#00E5FF]/20 bg-[#111B2C] px-2.5 py-1 rounded">
              UV ENGINEERS
            </span>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-md text-[11px] sm:text-xs font-semibold bg-[#00E5FF] text-[#060810] hover:bg-[#67E8F9] transition-colors shadow-[0_0_20px_rgba(0,229,255,0.3)] whitespace-nowrap"
            >
              COMMAND CENTRE
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Cinematic 3D Hero */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-14 lg:py-20 grid lg:grid-cols-12 gap-8 lg:gap-10 items-center overflow-x-hidden">
        <div className="lg:col-span-6 min-w-0 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#111B2C] border border-[#00E5FF]/35 px-3 py-1.5 font-mono text-[10px] sm:text-[11px] text-[#67E8F9] max-w-full">
            <ShieldCheck className="h-3.5 w-3.5 text-[#00E5FF] shrink-0" />
            <span className="truncate">ZENITH&apos;26 | RT-02 | AI-POWERED RETAIL INTELLIGENCE</span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] text-[#F8FAFC] break-words">
            INTELLIGENCE{" "}
            <span className="bg-gradient-to-r from-[#00E5FF] via-[#2675FF] to-[#8B5CF6] bg-clip-text text-transparent">
              BEHIND EVERY RETURN.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-[#94A3B8] max-w-xl leading-relaxed">
            An intelligent retail decision platform that distinguishes genuine customer grievances from abusive return
            behaviour through machine learning, calibrated risk analysis and responsible AI.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href="#architecture"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-md text-xs font-semibold tracking-wider uppercase bg-[#00E5FF] text-[#060810] hover:bg-[#67E8F9] transition-all shadow-[0_0_24px_rgba(0,229,255,0.35)]"
            >
              EXPLORE INTELLIGENCE
              <ArrowRight className="h-4 w-4" />
            </a>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-md text-xs font-semibold tracking-wider uppercase bg-[#111B2C] border border-[#00E5FF]/35 text-[#F8FAFC] hover:border-[#00E5FF] hover:bg-[#172238] transition-all"
            >
              VIEW LIVE DASHBOARD
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[#00E5FF]/15 text-xs">
            <div>
              <div className="font-mono text-[#00E5FF] font-semibold">10:1 POLICY</div>
              <div className="text-[#94A3B8] mt-0.5">Wrong-block protection</div>
            </div>
            <div>
              <div className="font-mono text-[#8B5CF6] font-semibold">MULTILINGUAL</div>
              <div className="text-[#94A3B8] mt-0.5">English, Hinglish &amp; Hindi</div>
            </div>
            <div>
              <div className="font-mono text-[#20C997] font-semibold">CALIBRATED</div>
              <div className="text-[#94A3B8] mt-0.5">True P(abusive) risk</div>
            </div>
          </div>
        </div>

        {/* 3D Neural Intelligence Core */}
        <div className="lg:col-span-6 min-w-0">
          <div className="neural-panel rounded-2xl p-4 sm:p-6 relative overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-[#67E8F9] mb-1">
              <span>NEURAL CORE // INTERACTIVE WEBGL</span>
              <span className="text-[#A855F7]">MOVE POINTER TO INSPECT</span>
            </div>
            <NeuralCore3D />
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-[#94A3B8] pt-2 border-t border-[#00E5FF]/10">
              <span>OFFICIAL CORPUS: 43,068 TRAIN · 16,932 TEST</span>
              <span className="text-[#20C997]">3-WAY ROUTING READY</span>
            </div>
          </div>
        </div>
      </section>

      {/* Scroll Indicator */}
      <div className="relative z-10 flex justify-center pb-8">
        <a
          href="#triage"
          className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#94A3B8] hover:text-[#00E5FF] transition-colors"
        >
          <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
          <span>SCROLL TO SYSTEM ARCHITECTURE</span>
        </a>
      </div>

      {/* Three-Way Operational Decision Outcomes */}
      <section id="triage" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="max-w-2xl">
          <div className="font-mono text-xs text-[#00E5FF] uppercase tracking-wider">Cost-Sensitive Triage</div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
            Three-Way Operational Routing
          </h2>
          <p className="text-sm text-[#94A3B8] mt-2">
            Wrongly escalating a genuine customer costs 10x a missed fraud. RETURNIQ never auto-rejects on a single signal.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          <div className="neural-panel rounded-xl p-5 border-t-2 border-t-[#20C997] space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-[#20C997]">AUTO-APPROVE</span>
              <CheckCircle2 className="h-5 w-5 text-[#20C997]" />
            </div>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              Low calibrated abuse probability with clear quality, fit, or wrong-item grievance. Instant free pickup &amp; refund.
            </p>
          </div>

          <div className="neural-panel rounded-xl p-5 border-t-2 border-t-[#F5B942] space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-[#F5B942]">INSPECT</span>
              <Eye className="h-5 w-5 text-[#F5B942]" />
            </div>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              Uncertain or mixed-signal request. Routed to lightweight parcel verification—protects customers from false accusations.
            </p>
          </div>

          <div className="neural-panel rounded-xl p-5 border-t-2 border-t-[#F05268] space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-[#F05268]">ESCALATE</span>
              <ShieldAlert className="h-5 w-5 text-[#F05268]" />
            </div>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              High calibrated risk backed by converging historical and order signals. Routed to human specialist review.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Neural Flow Architecture */}
      <section id="architecture" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="font-mono text-xs text-[#8B5CF6] uppercase tracking-wider">Neural Pipeline</div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
              End-to-End Decision Architecture
            </h2>
          </div>
          <div className="flex gap-3">
            <Link href="/fairness" className="inline-flex items-center gap-1.5 text-xs font-mono text-[#00E5FF] hover:underline">
              <Scale className="h-3.5 w-3.5" /> Fairness Monitor
            </Link>
            <Link href="/quality" className="inline-flex items-center gap-1.5 text-xs font-mono text-[#A855F7] hover:underline">
              <PackageCheck className="h-3.5 w-3.5" /> Size-Chart Top 5
            </Link>
          </div>
        </div>

        <NeuralFlowPipeline />
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[#00E5FF]/15 bg-[#090D18]/90 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#94A3B8]">
          <div>
            <div className="font-display font-semibold text-[#00E5FF]">
              RETURNIQ · ZENITH&apos;26 (RT-02) · TEAM ID: ZE2K26152
            </div>
            <div className="mt-1">
              UV ENGINEERS — Monish G. · Deepak S. · Rithvik Ram Ayyappan M. B. · Bannari Amman Institute of Technology (BIT)
            </div>
          </div>
          <div className="flex gap-5 font-mono">
            <Link href="/dashboard" className="text-[#00E5FF] hover:underline">Command Centre</Link>
            <Link href="/evaluation" className="text-[#00E5FF] hover:underline">Evaluation</Link>
            <Link href="/settings" className="text-[#00E5FF] hover:underline">System Status</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
