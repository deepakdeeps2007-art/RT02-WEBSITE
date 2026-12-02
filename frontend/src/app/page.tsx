import Link from "next/link";
import {
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  Eye,
  Layers,
  PackageCheck,
  Scale,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F1F6F4] text-[#202724]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#DCE5E1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-md bg-[#202724] border border-[#D9B061] flex items-center justify-center text-[#D9B061] font-serif font-bold text-base">
              RQ
            </div>
            <div>
              <span className="font-serif font-bold text-xl text-[#202724] tracking-wide">
                RETURNIQ
              </span>
              <span className="ml-2.5 hidden sm:inline-block text-[11px] font-medium text-[#202724] bg-[#D9B061]/20 border border-[#D9B061]/50 px-2.5 py-0.5 rounded">
                ZENITH&apos;26 · RT-02
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#68736F]">
            <a href="#workflow" className="hover:text-[#202724] transition-colors">3-Way Workflow</a>
            <a href="#explainability" className="hover:text-[#202724] transition-colors">Explainable AI</a>
            <a href="#fairness" className="hover:text-[#202724] transition-colors">Customer Fairness</a>
            <a href="#architecture" className="hover:text-[#202724] transition-colors">Architecture</a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/analysis"
              className="hidden sm:inline-flex items-center px-3.5 py-2 rounded-md text-sm font-medium border border-[#DCE5E1] bg-white text-[#202724] hover:bg-[#F1F6F4]"
            >
              Try Live Demo
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-semibold bg-[#D9B061] text-[#202724] hover:bg-[#c99e4e] transition-colors"
            >
              Launch Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-white border-b border-[#DCE5E1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-md bg-[#F1F6F4] border border-[#DCE5E1] px-3.5 py-1.5 text-xs font-medium text-[#202724]">
              <ShieldCheck className="h-4 w-4 text-[#D9B061]" />
              Retail Return Intelligence &amp; Fair Grievance Sorter
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#202724] tracking-tight leading-[1.08]">
              Intelligent Return Decisions.{" "}
              <span className="italic text-[#B0883D]">Fairer Customer Experiences.</span>
            </h1>
            <p className="text-base sm:text-lg text-[#68736F] max-w-2xl leading-relaxed">
              Online fashion returns run 25–40%. Blanket-blocking customers destroys loyalty, while manual review cannot scale.
              RETURNIQ combines structured order behaviour with multilingual complaint understanding (English, Hinglish,
              transliterated Hindi) to separate genuine grievances from suspicious patterns—never treating an AI score as proof of fraud.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md text-sm font-semibold bg-[#D9B061] text-[#202724] hover:bg-[#c99e4e] transition-colors"
              >
                Launch Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/analysis"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md text-sm font-semibold bg-[#F1F6F4] border border-[#DCE5E1] text-[#202724] hover:bg-[#e5eeea] transition-colors"
              >
                Try Live Demo
              </Link>
            </div>
            <p className="text-xs text-[#68736F]">
              Cost-sensitive policy: 1 wrong customer block ≈ 10 missed frauds · 30-day free returns · Human-in-the-loop override on every case.
            </p>
          </div>

          {/* Right Hero Panel: 3-Way Decision Card */}
          <div className="lg:col-span-5 bg-[#F1F6F4] border border-[#DCE5E1] rounded-lg p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#DCE5E1] pb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#68736F]">
                Three-Way Decision Routing
              </span>
              <span className="text-xs font-semibold text-[#B0883D]">10:1 Cost Policy</span>
            </div>

            <div className="space-y-3">
              <div className="p-4 rounded-md bg-white border border-[#25845A]/30 flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-[#25845A] shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold text-[#202724]">AUTO-APPROVE</div>
                  <p className="text-xs text-[#68736F] mt-0.5 leading-relaxed">
                    Low calibrated risk + clear quality, fit, or wrong-item grievance. Instant free pickup &amp; refund.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-md bg-white border border-[#C58A32]/35 flex items-start gap-3">
                <Eye className="h-5 w-5 text-[#C58A32] shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold text-[#202724]">INSPECT</div>
                  <p className="text-xs text-[#68736F] mt-0.5 leading-relaxed">
                    Mixed signals or short/ambiguous explanation. Routed to verification—never auto-accused.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-md bg-white border border-[#C65353]/35 flex items-start gap-3">
                <ShieldAlert className="h-5 w-5 text-[#C65353] shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold text-[#202724]">ESCALATE</div>
                  <p className="text-xs text-[#68736F] mt-0.5 leading-relaxed">
                    Converging behavioural &amp; claim signals. Specialist human review required before action.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Capabilities */}
      <section id="workflow" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-8">
        <div className="max-w-2xl">
          <h2 className="font-serif text-3xl font-semibold text-[#202724]">
            Designed for Retail Operations &amp; Customer Trust
          </h2>
          <p className="mt-2 text-sm text-[#68736F]">
            Every module in RETURNIQ addresses RT-02: asymmetric cost protection, explainability, fairness auditing, and SKU size-chart feedback.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-white border border-[#DCE5E1] rounded-lg p-5 space-y-2.5">
            <Scale className="h-6 w-6 text-[#D9B061]" />
            <h3 className="font-serif text-xl font-semibold text-[#202724]">Cost-Sensitive Routing</h3>
            <p className="text-xs text-[#68736F] leading-relaxed">
              Optimizes a 10:1 cost ratio (1 wrong customer block vs. 10 missed frauds) using calibrated probabilities and a safe INSPECT buffer.
            </p>
          </div>

          <div className="bg-white border border-[#DCE5E1] rounded-lg p-5 space-y-2.5">
            <BrainCircuit className="h-6 w-6 text-[#647F91]" />
            <h3 className="font-serif text-xl font-semibold text-[#202724]">Multilingual Text NLP</h3>
            <p className="text-xs text-[#68736F] leading-relaxed">
              Normalizes messy English, Hinglish, and transliterated Hindi with typo handling—without penalizing non-English speakers.
            </p>
          </div>

          <div className="bg-white border border-[#DCE5E1] rounded-lg p-5 space-y-2.5">
            <PackageCheck className="h-6 w-6 text-[#C58A32]" />
            <h3 className="font-serif text-xl font-semibold text-[#202724]">Size-Chart Intelligence</h3>
            <p className="text-xs text-[#68736F] leading-relaxed">
              Aggregates genuine fit and quality complaints to pinpoint SKUs whose size guidance needs correction.
            </p>
          </div>

          <div className="bg-white border border-[#DCE5E1] rounded-lg p-5 space-y-2.5">
            <Layers className="h-6 w-6 text-[#25845A]" />
            <h3 className="font-serif text-xl font-semibold text-[#202724]">Audit &amp; Human Override</h3>
            <p className="text-xs text-[#68736F] leading-relaxed">
              Analysts can approve, inspect, escalate, or override any AI recommendation while preserving the original AI prediction.
            </p>
          </div>
        </div>
      </section>

      {/* Explainable AI & Fairness */}
      <section id="explainability" className="bg-white border-y border-[#DCE5E1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid lg:grid-cols-2 gap-10 items-start">
          <div className="space-y-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#B0883D]">
              Evidence-Based Explainability
            </span>
            <h2 className="font-serif text-3xl font-semibold text-[#202724]">
              Transparent Reasoning on Every Decision
            </h2>
            <p className="text-sm text-[#68736F] leading-relaxed">
              A raw risk score is never treated as proof of fraud. RETURNIQ separates structured behavioural signals from
              text-derived grievance evidence, shows additive log-odds contributions, and lists reasons <em>against</em> a fraud conclusion.
            </p>
            <div className="bg-[#F1F6F4] border border-[#DCE5E1] rounded-lg p-4 text-xs text-[#202724] space-y-1.5">
              <div className="font-semibold">Example Explanation:</div>
              <p className="text-[#68736F]">
                &ldquo;Inspection recommended because the return pattern differs from the customer&apos;s previous behaviour and the
                explanation needs additional verification. No single signal establishes fraud.&rdquo;
              </p>
            </div>
          </div>

          <div id="fairness" className="space-y-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#25845A]">
              Fairness Monitoring
            </span>
            <h2 className="font-serif text-3xl font-semibold text-[#202724]">
              Protected Customer Groups
            </h2>
            <p className="text-sm text-[#68736F] leading-relaxed">
              Our Fairness Monitor audits false-positive rates, precision, and recall across key dimensions, flagging small sample sizes:
            </p>
            <ul className="space-y-2.5 text-sm text-[#202724]">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#25845A] shrink-0" />
                <span><strong>New Customers (&le; 30 days):</strong> Tenure-tempered return rate prevents unfair 1st-return flags.</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#25845A] shrink-0" />
                <span><strong>Low-Value Orders (&lt; ₹800):</strong> Monitored for equal auto-approval treatment.</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#25845A] shrink-0" />
                <span><strong>Non-English / Hinglish Text:</strong> Language is never used as a risk signal.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Architecture Overview */}
      <section id="architecture" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-6">
        <h2 className="font-serif text-3xl font-semibold text-[#202724]">Technical Architecture</h2>
        <div className="grid md:grid-cols-3 gap-5 text-sm">
          <div className="bg-white border border-[#DCE5E1] rounded-lg p-5 space-y-2">
            <div className="text-xs font-semibold text-[#B0883D] uppercase">Frontend Layer</div>
            <div className="font-semibold text-[#202724]">Next.js 15 (TypeScript) + Tailwind CSS</div>
            <p className="text-xs text-[#68736F]">
              Clermont-inspired editorial UI with Cormorant Garamond headings, Inter body text, Recharts analytics, and threshold simulation.
            </p>
          </div>
          <div className="bg-white border border-[#DCE5E1] rounded-lg p-5 space-y-2">
            <div className="text-xs font-semibold text-[#647F91] uppercase">AI / ML &amp; API Layer</div>
            <div className="font-semibold text-[#202724]">FastAPI + Scikit-learn + NLP</div>
            <p className="text-xs text-[#68736F]">
              Multilingual text normalization, Platt-calibrated logistic risk scoring, cost-sensitive 3-way routing, and CSV batch scoring.
            </p>
          </div>
          <div className="bg-white border border-[#DCE5E1] rounded-lg p-5 space-y-2">
            <div className="text-xs font-semibold text-[#25845A] uppercase">Data &amp; Audit Layer</div>
            <div className="font-semibold text-[#202724]">SQLAlchemy Relational Schema</div>
            <p className="text-xs text-[#68736F]">
              Normalized tables for customers, products, orders, return requests, AI predictions, human reviews, and audit logs.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#202724] text-[#DCE5E1] border-t border-[#DCE5E1]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
          <div>
            <div className="font-serif text-base font-semibold text-[#D9B061]">
              RETURNIQ · ZENITH&apos;26 (RT-02)
            </div>
            <div className="mt-1 text-[#F1F6F4]/80">
              Team UV ENGINEERS — MONISH .G · DEEPAK .S · RITHVIK RAM M.B · Bannari Amman Institute of Technology (BIT), Tamil Nadu
            </div>
          </div>
          <div className="flex gap-5">
            <Link href="/dashboard" className="text-[#D9B061] hover:underline">Operations Dashboard</Link>
            <Link href="/evaluation" className="text-[#D9B061] hover:underline">Model Evaluation</Link>
            <Link href="/settings" className="text-[#D9B061] hover:underline">System Status</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
