"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, ChevronDown, Database, Globe2, Layers, Scale, ShieldCheck, Sparkles } from "lucide-react";
import { NeuralFlowPipeline } from "@/components/NeuralFlowPipeline";
import { ReturnIQBrandMark } from "@/components/AppShell";

const NeuralReactor3D = dynamic(
  () => import("@/components/three/NeuralReactor3D").then((m) => m.NeuralReactor3D),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[380px] rounded-xl bg-[#130D20] border border-[#FF2BD6]/25 flex items-center justify-center">
        <span className="font-mono text-xs text-[#FF2BD6] animate-pulse">INITIALIZING NEURAL REACTOR...</span>
      </div>
    ),
  }
);

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#05030A] text-[#F8F5FF] relative overflow-x-hidden">
      <div className="fixed inset-0 cyber-grid pointer-events-none" />
      <div className="fixed inset-0 scanline-overlay pointer-events-none" />
      <div className="fixed -top-40 left-1/4 w-[520px] h-[520px] rounded-full bg-[#FF2BD6]/10 blur-[140px] pointer-events-none" />
      <div className="fixed bottom-0 right-1/4 w-[480px] h-[480px] rounded-full bg-[#673BFF]/12 blur-[140px] pointer-events-none" />

      {/* Top Navigation */}
      <header className="sticky top-0 z-40 bg-[#090611]/90 backdrop-blur-md border-b border-[#FF2BD6]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ReturnIQBrandMark className="h-9 w-9 drop-shadow-[0_0_14px_rgba(255,43,214,0.45)]" />
            <div>
              <span className="font-display font-bold text-lg text-[#F8F5FF] tracking-wider">
                RETURNIQ
              </span>
              <span className="ml-2.5 hidden sm:inline-block font-mono text-[10px] text-[#EDE7FF] bg-[#FF2BD6]/15 border border-[#FF2BD6]/40 px-2 py-0.5 rounded">
                ZE2K26152 · RT-02
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-[#B7A9C8]">
            <Link href="/dashboard" className="hover:text-[#FF2BD6] transition-colors">Dashboard</Link>
            <Link href="/returns" className="hover:text-[#FF2BD6] transition-colors">Returns</Link>
            <Link href="/analysis" className="hover:text-[#FF2BD6] transition-colors">Analysis</Link>
            <Link href="/fairness" className="hover:text-[#FF2BD6] transition-colors">Fairness</Link>
            <Link href="/quality" className="hover:text-[#FF2BD6] transition-colors">Product Quality</Link>
            <Link href="/evaluation" className="hover:text-[#FF2BD6] transition-colors">Evaluation</Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <span className="hidden lg:inline-flex font-mono text-[11px] text-[#EDE7FF] border border-[#B026FF]/40 bg-[#130D20] px-2.5 py-1 rounded">
              UV ENGINEERS
            </span>
            <Link
              href="/dashboard"
              className="cyber-glow-btn inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-md text-[11px] sm:text-xs font-semibold text-[#F8F5FF] transition-all whitespace-nowrap"
            >
              ENTER COMMAND CENTRE
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Cyberpunk Neural Reactor Hero */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-14 lg:py-16 grid lg:grid-cols-12 gap-8 lg:gap-10 items-center overflow-x-hidden">
        <div className="lg:col-span-6 min-w-0 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#130D20] border border-[#FF2BD6]/45 px-3.5 py-1.5 font-mono text-[10px] sm:text-[11px] text-[#EDE7FF] max-w-full">
            <ShieldCheck className="h-3.5 w-3.5 text-[#FF2BD6] shrink-0" />
            <span className="truncate">ZENITH&apos;26 // RT-02 // UV ENGINEERS</span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] text-[#F8F5FF] break-words">
            THE FUTURE{" "}
            <span className="bg-gradient-to-r from-[#FF2BD6] via-[#B026FF] to-[#2675FF] bg-clip-text text-transparent">
              OF RETURN INTELLIGENCE.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-[#B7A9C8] max-w-xl leading-relaxed">
            An intelligent retail decision platform that distinguishes genuine customer grievances from abusive return
            behaviour using machine learning, calibrated risk analysis and responsible AI.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/dashboard"
              className="cyber-glow-btn inline-flex items-center gap-2 px-5 py-3 rounded-md text-xs font-semibold tracking-wider uppercase text-[#F8F5FF] transition-all"
            >
              ENTER COMMAND CENTRE
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#architecture"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-md text-xs font-semibold tracking-wider uppercase bg-[#130D20] border border-[#B026FF]/45 text-[#F8F5FF] hover:border-[#FF2BD6] hover:bg-[#1B122B] transition-all"
            >
              EXPLORE THE INTELLIGENCE ENGINE
            </a>
          </div>

          {/* Official Dataset Facts */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[#FF2BD6]/20 text-xs">
            <div className="p-2.5 rounded bg-[#130D20]/80 border border-[#B026FF]/25">
              <div className="font-mono text-[#FF2BD6] font-bold">43,068</div>
              <div className="text-[#B7A9C8] text-[11px] mt-0.5">Official train rows</div>
            </div>
            <div className="p-2.5 rounded bg-[#130D20]/80 border border-[#B026FF]/25">
              <div className="font-mono text-[#B026FF] font-bold">16,932</div>
              <div className="text-[#B7A9C8] text-[11px] mt-0.5">Official test rows</div>
            </div>
            <div className="p-2.5 rounded bg-[#130D20]/80 border border-[#B026FF]/25">
              <div className="font-mono text-[#2675FF] font-bold">MULTILINGUAL</div>
              <div className="text-[#B7A9C8] text-[11px] mt-0.5">EN, Hinglish &amp; Hindi</div>
            </div>
            <div className="p-2.5 rounded bg-[#130D20]/80 border border-[#B026FF]/25">
              <div className="font-mono text-[#32E6A1] font-bold">3-WAY</div>
              <div className="text-[#B7A9C8] text-[11px] mt-0.5">10:1 cost-aware routing</div>
            </div>
          </div>
        </div>

        {/* 3D Neural Reactor */}
        <div className="lg:col-span-6 min-w-0">
          <NeuralReactor3D />
        </div>
      </section>

      {/* Scroll Indicator */}
      <div className="relative z-10 flex justify-center pb-8">
        <a
          href="#triage"
          className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#B7A9C8] hover:text-[#FF2BD6] transition-colors"
        >
          <span>SCROLL TO CYBERPUNK TRIAGE ARCHITECTURE</span>
          <ChevronDown className="h-3.5 w-3.5 animate-bounce" />
        </a>
      </div>

      {/* Three-Way Cost-Sensitive Routing */}
      <section id="triage" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-widest text-[#FF2BD6]">
              Asymmetric Cost Policy (10:1 Wrong-Block Protection)
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F8F5FF] mt-1">
              Three-Way Operational Decision Routing
            </h2>
          </div>
          <Link href="/analysis" className="font-mono text-xs text-[#FF2BD6] hover:underline inline-flex items-center gap-1">
            Launch Live Analyzer <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          <div className="neural-panel rounded-xl p-5 border-t-2 border-t-[#32E6A1]">
            <div className="font-mono text-xs font-semibold text-[#32E6A1]">01 // AUTO-APPROVE</div>
            <h3 className="font-display text-lg font-semibold text-[#F8F5FF] mt-2">Protect Genuine Shoppers</h3>
            <p className="text-xs text-[#B7A9C8] mt-2 leading-relaxed">
              Instant approval for clear size/fit, quality, or wrong-item grievances—zero friction for legitimate buyers.
            </p>
          </div>
          <div className="neural-panel rounded-xl p-5 border-t-2 border-t-[#FFB547]">
            <div className="font-mono text-xs font-semibold text-[#FFB547]">02 // INSPECT</div>
            <h3 className="font-display text-lg font-semibold text-[#F8F5FF] mt-2">Resolve Ambiguity Safely</h3>
            <p className="text-xs text-[#B7A9C8] mt-2 leading-relaxed">
              Mixed-signal or vague complaints route to human verification rather than risking a 10x false accusation.
            </p>
          </div>
          <div className="neural-panel rounded-xl p-5 border-t-2 border-t-[#FF426D]">
            <div className="font-mono text-xs font-semibold text-[#FF426D]">03 // ESCALATE</div>
            <h3 className="font-display text-lg font-semibold text-[#F8F5FF] mt-2">Human Specialist Review</h3>
            <p className="text-xs text-[#B7A9C8] mt-2 leading-relaxed">
              High calibrated P(abusive) requests with converging multi-signal evidence escalate for analyst review.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Architecture Flow */}
      <section id="architecture" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <NeuralFlowPipeline />
      </section>

      {/* Page-by-Page 3D Modules */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <CapabilityCard
          icon={<Layers className="h-5 w-5 text-[#FF2BD6]" />}
          title="3D Command Matrix"
          desc="Interactive dimensional bars for AUTO-APPROVE, INSPECT, ESCALATE & risk telemetry."
          href="/dashboard"
        />
        <CapabilityCard
          icon={<Globe2 className="h-5 w-5 text-[#B026FF]" />}
          title="3D Risk Scanner"
          desc="Real-time return scanner & evidence constellation across 1,000+ operational records."
          href="/returns"
        />
        <CapabilityCard
          icon={<Scale className="h-5 w-5 text-[#32E6A1]" />}
          title="3D Fairness Lab"
          desc="Three interactive comparison stations auditing New, Low-Value & Hinglish cohorts."
          href="/fairness"
        />
        <CapabilityCard
          icon={<Database className="h-5 w-5 text-[#2675FF]" />}
          title="3D Quality & Data Lab"
          desc="Official Top-5 size-chart correction platforms & RT-02 dataset universe."
          href="/quality"
        />
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[#FF2BD6]/20 bg-[#090611]/90 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#B7A9C8]">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#FF2BD6]" />
            <span className="font-display font-semibold text-[#F8F5FF]">RETURNIQ</span>
            <span>· ZENITH&apos;26 RT-02 · Team UV ENGINEERS (ZE2K26152)</span>
          </div>
          <div className="font-mono text-[11px] text-[#766B87]">
            Monish G · Deepak S · Rithvik Ram M.B — Bannari Amman Institute of Technology
          </div>
        </div>
      </footer>
    </div>
  );
}

function CapabilityCard({
  icon,
  title,
  desc,
  href,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="neural-panel rounded-xl p-5 hover:border-[#FF2BD6]/60 transition-all group block"
    >
      <div className="flex items-center justify-between">
        {icon}
        <ArrowRight className="h-4 w-4 text-[#766B87] group-hover:text-[#FF2BD6] transition-colors" />
      </div>
      <h3 className="font-display text-base font-semibold text-[#F8F5FF] mt-3">{title}</h3>
      <p className="text-xs text-[#B7A9C8] mt-1.5 leading-relaxed">{desc}</p>
    </Link>
  );
}
