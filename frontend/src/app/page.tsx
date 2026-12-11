"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, ChevronDown, Database, Globe2, Layers, PlayCircle, Scale, ShieldCheck, Sparkles } from "lucide-react";
import { NeuralFlowPipeline } from "@/components/NeuralFlowPipeline";
import { ReturnIQBrandMark } from "@/components/AppShell";
import { useReturnIQStory } from "@/components/StartupStoryProvider";

const NeuralReactor3D = dynamic(
  () => import("@/components/three/NeuralReactor3D").then((m) => m.NeuralReactor3D),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[380px] rounded-xl bg-[#FFFFFF] border border-[#B4A58F] flex items-center justify-center">
        <span className="font-mono text-xs text-[#3A3028] animate-pulse">INITIALIZING 3D INTELLIGENCE CORE...</span>
      </div>
    ),
  }
);

export default function LandingPage() {
  const { openStory } = useReturnIQStory();

  return (
    <div className="min-h-screen bg-[#F1F6F4] text-[#20211F] relative overflow-x-hidden">
      <div className="fixed inset-0 luxury-grid pointer-events-none opacity-80" />

      {/* Top Navigation */}
      <header className="sticky top-0 z-40 bg-[#FFFFFF]/92 backdrop-blur-md border-b border-[#E5E0D5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ReturnIQBrandMark className="h-9 w-9" />
            <div>
              <span className="font-serif font-bold text-xl text-[#20211F] tracking-wide">
                RETURNIQ
              </span>
              <span className="ml-2.5 hidden sm:inline-block font-mono text-[10px] text-[#3A3028] bg-[#F8F6F0] border border-[#B4A58F] px-2 py-0.5 rounded">
                ZE2K26152 · RT-02
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-[#69716D]">
            <Link href="/dashboard" className="hover:text-[#20211F] transition-colors">Dashboard</Link>
            <Link href="/returns" className="hover:text-[#20211F] transition-colors">Returns</Link>
            <Link href="/analysis" className="hover:text-[#20211F] transition-colors">Analysis</Link>
            <Link href="/fairness" className="hover:text-[#20211F] transition-colors">Fairness</Link>
            <Link href="/quality" className="hover:text-[#20211F] transition-colors">Product Quality</Link>
            <Link href="/evaluation" className="hover:text-[#20211F] transition-colors">Evaluation</Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <span className="hidden lg:inline-flex font-mono text-[11px] text-[#202724] border border-[#B4A58F] bg-[#F8F6F0] px-2.5 py-1 rounded">
              UV ENGINEERS
            </span>
            <Link
              href="/dashboard"
              className="gold-accent-btn inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-md text-[11px] sm:text-xs font-semibold whitespace-nowrap"
            >
              VIEW COMMAND CENTRE
              <ArrowRight className="h-3.5 w-3.5 text-[#D9B061]" />
            </Link>
          </div>
        </div>
      </header>

      {/* Luxury Editorial + 3D Hero */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-14 lg:py-16 grid lg:grid-cols-12 gap-8 lg:gap-10 items-center overflow-x-hidden">
        <div className="lg:col-span-6 min-w-0 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#FFFFFF] border border-[#B4A58F] px-3.5 py-1.5 font-mono text-[10px] sm:text-[11px] text-[#202724] max-w-full">
            <ShieldCheck className="h-3.5 w-3.5 text-[#D9B061] shrink-0" />
            <span className="truncate">ZENITH&apos;26 // RT-02 // UV ENGINEERS</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.06] text-[#20211F] break-words">
            INTELLIGENCE{" "}
            <span className="text-[#D9B061]">BEHIND EVERY RETURN.</span>
          </h1>

          <p className="text-base sm:text-lg text-[#69716D] max-w-xl leading-relaxed">
            An intelligent retail decision platform that distinguishes genuine customer grievances from abusive return
            behaviour through machine learning, calibrated risk analysis and responsible AI.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <a
              href="#architecture"
              className="gold-accent-btn inline-flex items-center gap-2 px-5 py-3 rounded-md text-xs font-semibold tracking-wider uppercase"
            >
              EXPLORE INTELLIGENCE
              <ArrowRight className="h-4 w-4 text-[#D9B061]" />
            </a>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-md text-xs font-semibold tracking-wider uppercase bg-[#FFFFFF] border border-[#B4A58F] text-[#20211F] hover:bg-[#F8F6F0] transition-all"
            >
              VIEW COMMAND CENTRE
            </Link>
            <button
              type="button"
              onClick={openStory}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-md text-xs font-semibold tracking-wider uppercase bg-[#F8F6F0] border border-[#E5E0D5] text-[#3A3028] hover:border-[#D9B061] transition-all cursor-pointer"
            >
              <PlayCircle className="h-4 w-4 text-[#B88A44]" />
              WATCH 3D STORY
            </button>
          </div>

          {/* Discreet Official Dataset Facts */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[#E5E0D5] text-xs">
            <div className="p-2.5 rounded bg-[#FFFFFF] border border-[#E5E0D5]">
              <div className="font-mono text-[#20211F] font-bold">43,068</div>
              <div className="text-[#69716D] text-[11px] mt-0.5">Training records</div>
            </div>
            <div className="p-2.5 rounded bg-[#FFFFFF] border border-[#E5E0D5]">
              <div className="font-mono text-[#20211F] font-bold">16,932</div>
              <div className="text-[#69716D] text-[11px] mt-0.5">Test records</div>
            </div>
            <div className="p-2.5 rounded bg-[#FFFFFF] border border-[#E5E0D5]">
              <div className="font-mono text-[#3A3028] font-bold">MULTILINGUAL</div>
              <div className="text-[#69716D] text-[11px] mt-0.5">EN, Hinglish &amp; Hindi</div>
            </div>
            <div className="p-2.5 rounded bg-[#FFFFFF] border border-[#E5E0D5]">
              <div className="font-mono text-[#278768] font-bold">3-WAY</div>
              <div className="text-[#69716D] text-[11px] mt-0.5">10:1 cost-aware routing</div>
            </div>
          </div>
        </div>

        {/* 3D Architectural Intelligence Core */}
        <div className="lg:col-span-6 min-w-0">
          <NeuralReactor3D />
        </div>
      </section>

      {/* Scroll Indicator */}
      <div className="relative z-10 flex justify-center pb-8">
        <a
          href="#triage"
          className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#69716D] hover:text-[#20211F] transition-colors"
        >
          <span>EXPLORE DECISION ARCHITECTURE</span>
          <ChevronDown className="h-3.5 w-3.5 animate-bounce text-[#D9B061]" />
        </a>
      </div>

      {/* Three-Way Cost-Sensitive Routing (Warm Ivory Band) */}
      <section id="triage" className="relative z-10 bg-[#F8F6F0]/90 border-y border-[#E5E0D5] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-widest text-[#B88A44] font-semibold">
                Asymmetric Cost Policy (10:1 Wrong-Block Protection)
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#20211F] mt-1">
                Three-Way Operational Decision Routing
              </h2>
            </div>
            <Link href="/analysis" className="font-mono text-xs text-[#3A3028] hover:text-[#B88A44] inline-flex items-center gap-1">
              Launch Live Analyzer <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            <div className="luxury-panel rounded-xl p-5 border-t-2 border-t-[#278768]">
              <div className="font-mono text-xs font-semibold text-[#278768]">01 // AUTO-APPROVE</div>
              <h3 className="font-serif text-xl font-semibold text-[#20211F] mt-2">Protect Genuine Shoppers</h3>
              <p className="text-xs text-[#69716D] mt-2 leading-relaxed">
                Instant approval for clear size/fit, quality, or wrong-item grievances—zero friction for legitimate buyers.
              </p>
            </div>
            <div className="luxury-panel rounded-xl p-5 border-t-2 border-t-[#C18A35]">
              <div className="font-mono text-xs font-semibold text-[#C18A35]">02 // INSPECT</div>
              <h3 className="font-serif text-xl font-semibold text-[#20211F] mt-2">Resolve Ambiguity Safely</h3>
              <p className="text-xs text-[#69716D] mt-2 leading-relaxed">
                Mixed-signal or vague complaints route to human verification rather than risking a 10x false accusation.
              </p>
            </div>
            <div className="luxury-panel rounded-xl p-5 border-t-2 border-t-[#C34D4D]">
              <div className="font-mono text-xs font-semibold text-[#C34D4D]">03 // ESCALATE</div>
              <h3 className="font-serif text-xl font-semibold text-[#20211F] mt-2">Human Specialist Review</h3>
              <p className="text-xs text-[#69716D] mt-2 leading-relaxed">
                High calibrated P(abusive) requests with converging multi-signal evidence escalate for analyst review.
              </p>
            </div>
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
          icon={<Layers className="h-5 w-5 text-[#D9B061]" />}
          title="3D Command Matrix"
          desc="Interactive dimensional bars for AUTO-APPROVE, INSPECT, ESCALATE & risk telemetry."
          href="/dashboard"
        />
        <CapabilityCard
          icon={<Globe2 className="h-5 w-5 text-[#202724]" />}
          title="3D Risk Scanner"
          desc="Real-time return scanner & evidence network across 1,000+ operational records."
          href="/returns"
        />
        <CapabilityCard
          icon={<Scale className="h-5 w-5 text-[#87968A]" />}
          title="3D Fairness Lab"
          desc="Three interactive comparison stations auditing New, Low-Value & Hinglish cohorts."
          href="/fairness"
        />
        <CapabilityCard
          icon={<Database className="h-5 w-5 text-[#B88A44]" />}
          title="3D Quality & Data Lab"
          desc="Official Top-5 size-chart correction platforms & RT-02 dataset universe."
          href="/quality"
        />
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[#E5E0D5] bg-[#FFFFFF] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#69716D]">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#D9B061]" />
            <span className="font-serif font-semibold text-base text-[#20211F]">RETURNIQ</span>
            <span>· ZENITH&apos;26 RT-02 · Team UV ENGINEERS (ZE2K26152)</span>
          </div>
          <div className="font-mono text-[11px] text-[#69716D]">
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
      className="luxury-panel rounded-xl p-5 hover:border-[#D9B061] transition-all group block"
    >
      <div className="flex items-center justify-between">
        {icon}
        <ArrowRight className="h-4 w-4 text-[#69716D] group-hover:text-[#D9B061] transition-colors" />
      </div>
      <h3 className="font-serif text-lg font-semibold text-[#20211F] mt-3">{title}</h3>
      <p className="text-xs text-[#69716D] mt-1.5 leading-relaxed">{desc}</p>
    </Link>
  );
}
