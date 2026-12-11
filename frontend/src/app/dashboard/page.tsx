"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Cpu,
  FileSearch,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/AppShell";
import { DecisionBadge } from "@/components/DecisionBadge";
import { apiFetch } from "@/lib/api";

const DecisionMatrix3D = dynamic(
  () => import("@/components/three/DecisionMatrix3D").then((m) => m.DecisionMatrix3D),
  { ssr: false }
);

interface DashboardData {
  kpis: {
    total_requests: number;
    auto_approved: number;
    inspect: number;
    escalated: number;
    potentially_abusive: number;
    high_risk_count: number;
    genuine_grievance_rate: number;
    avg_review_time_sec: number;
    false_positive_rate_pct: number;
  };
  decision_distribution: { name: string; value: number }[];
  reason_distribution: { reason: string; key: string; count: number }[];
  category_patterns: { category: string; total: number; genuine: number; abusive_or_escalated: number }[];
  daily_trend: { date: string; total: number; auto_approve: number; inspect: number; escalate: number }[];
  risk_distribution: { bucket: string; count: number }[];
  language_distribution?: { language: string; count: number }[];
  filter_options: { categories: string[] };
}

interface DemoScenario {
  id: number;
  request_code: string;
  demo_scenario: string;
  reason_text: string;
  decision: string;
  confidence_score: number;
  calibrated_probability: number;
  risk_score: number;
  predicted_grievance: string;
  detected_language: string;
}

interface RecentItem {
  request_code: string;
  product_name: string;
  category: string;
  order_value: number;
  decision: string;
  risk_score: number;
  review_status: string;
  created_at: string;
}

interface DashboardHealth {
  model_version?: string;
  model_calibrated?: boolean;
  database_dialect?: string;
}

interface DashboardOfficialSummary {
  validation_score?: {
    primary_score: number;
    components: {
      savings: number;
    };
  };
}

const DECISION_COLORS: Record<string, string> = {
  "AUTO-APPROVE": "#32E6A1",
  INSPECT: "#FFB547",
  ESCALATE: "#FF426D",
};

const TOOLTIP_STYLE = {
  backgroundColor: "#090611",
  border: "1px solid rgba(255,43,214,0.45)",
  borderRadius: "8px",
  color: "#F8F5FF",
  fontSize: "12px",
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [demos, setDemos] = useState<DemoScenario[]>([]);
  const [pendingReviews, setPendingReviews] = useState<RecentItem[]>([]);
  const [official, setOfficial] = useState<DashboardOfficialSummary | null>(null);
  const [health, setHealth] = useState<DashboardHealth | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [dateRange, setDateRange] = useState("30d");
  const [category, setCategory] = useState("ALL");
  const [decision, setDecision] = useState("ALL");
  const [reason, setReason] = useState("ALL");
  const [tenure, setTenure] = useState("ALL");
  const [valueBand, setValueBand] = useState("ALL");

  useEffect(() => {
    apiFetch<{ scenarios: DemoScenario[] }>("/api/demo-scenarios").then((r) => setDemos(r.scenarios || [])).catch(() => {});
    apiFetch<{ items: RecentItem[] }>("/api/returns?decision=INSPECT&page_size=5").then((r) => setPendingReviews(r.items || [])).catch(() => {});
    apiFetch<DashboardOfficialSummary>("/api/official/summary").then(setOfficial).catch(() => {});
    apiFetch<DashboardHealth>("/api/health").then(setHealth).catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams({ date_range: dateRange, category, decision, reason, tenure });
    if (valueBand === "low") params.set("max_value", "799");
    if (valueBand === "mid") {
      params.set("min_value", "800");
      params.set("max_value", "2499");
    }
    if (valueBand === "high") params.set("min_value", "2500");

    apiFetch<DashboardData>(`/api/dashboard?${params.toString()}`)
      .then((res) => {
        if (active) {
          setData(res);
          setError("");
        }
      })
      .catch((e) => active && setError(e.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [dateRange, category, decision, reason, tenure, valueBand]);

  const highRiskPct = data
    ? Number(((data.kpis.high_risk_count / Math.max(data.kpis.total_requests, 1)) * 100).toFixed(1))
    : 0;

  return (
    <AppShell
      title="RETURNIQ // HOLOGRAPHIC COMMAND CENTRE"
      subtitle="Live Retail Return Intelligence · 3D Cyberpunk Operations & Cost-Sensitive Triage"
    >
      <div className="space-y-6">
        {/* Live System & Official Model Status Strip */}
        <div className="neural-panel rounded-lg p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-mono text-[#FF2BD6]">
              <Cpu className="h-4 w-4" />
              Model: <strong>{health?.model_version || "v2.0-hybrid-logreg"}</strong>
            </span>
            <span className="font-mono text-[#32E6A1]">
              Calibration: <strong>{health?.model_calibrated ? "ACTIVE" : "CHECKING"}</strong>
            </span>
            <span className="font-mono text-[#B7A9C8]">
              DB: <strong className="text-[#F8F5FF]">{health?.database_dialect?.toUpperCase() || "SQLITE"}</strong>
            </span>
            {official?.validation_score && (
              <span className="font-mono text-[#B026FF]">
                Official Val Primary Score: <strong className="text-[#F8F5FF]">{official.validation_score.primary_score.toFixed(4)}</strong> (Savings: {(official.validation_score.components.savings * 100).toFixed(1)}%)
              </span>
            )}
          </div>
          <Link href="/evaluation" className="font-mono text-[11px] text-[#FF2BD6] hover:underline inline-flex items-center gap-1">
            Official Benchmarks <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {/* 3D Holographic Command Matrix */}
        {data && (
          <DecisionMatrix3D
            counts={{
              total: data.kpis.total_requests,
              autoApprove: data.kpis.auto_approved,
              inspect: data.kpis.inspect,
              escalate: data.kpis.escalated,
              avgRiskScore: highRiskPct,
            }}
          />
        )}

        {/* Filters */}
        <div className="neural-panel rounded-lg p-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <FilterSelect label="Date Range" value={dateRange} onChange={setDateRange} options={[["7d", "Last 7 Days"], ["14d", "Last 14 Days"], ["30d", "Last 30 Days"]]} />
          <FilterSelect
            label="Category"
            value={category}
            onChange={setCategory}
            options={[["ALL", "All Categories"], ...(data?.filter_options?.categories || []).map((c): [string, string] => [c, c])]}
          />
          <FilterSelect
            label="Decision"
            value={decision}
            onChange={setDecision}
            options={[["ALL", "All Decisions"], ["AUTO-APPROVE", "AUTO-APPROVE"], ["INSPECT", "INSPECT"], ["ESCALATE", "ESCALATE"]]}
          />
          <FilterSelect
            label="Return Reason"
            value={reason}
            onChange={setReason}
            options={[
              ["ALL", "All Reasons"],
              ...(data?.reason_distribution || []).map((r): [string, string] => [r.key, r.reason]),
            ]}
          />
          <FilterSelect
            label="Customer Tenure"
            value={tenure}
            onChange={setTenure}
            options={[["ALL", "All Tenures"], ["new", "New (< 90d)"], ["established", "Established (90d+)"]]}
          />
          <FilterSelect
            label="Order Value"
            value={valueBand}
            onChange={setValueBand}
            options={[["ALL", "All Values"], ["low", "< ₹800"], ["mid", "₹800 – ₹2,499"], ["high", "₹2,500+"]]}
          />
        </div>

        {error && (
          <div className="rounded-lg border border-[#FF426D]/40 bg-[#FF426D]/10 p-4 text-sm text-[#FF426D]">
            Unable to load dashboard telemetry: {error}
          </div>
        )}

        {loading || !data ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-24 rounded-lg bg-[#130D20] border border-[#FF2BD6]/20 animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            {/* 8 KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <KpiCard icon={<FileSearch className="h-4 w-4 text-[#FF2BD6]" />} label="Total Return Requests" value={(data.kpis.total_requests ?? 0).toLocaleString()} accent="#FF2BD6" />
              <KpiCard icon={<CheckCircle2 className="h-4 w-4 text-[#32E6A1]" />} label="Auto-Approved" value={(data.kpis.auto_approved ?? 0).toLocaleString()} sub={`${Math.round(((data.kpis.auto_approved ?? 0) / Math.max(data.kpis.total_requests ?? 1, 1)) * 100)}% frictionless`} accent="#32E6A1" />
              <KpiCard icon={<AlertTriangle className="h-4 w-4 text-[#FFB547]" />} label="Requiring Inspection" value={(data.kpis.inspect ?? 0).toLocaleString()} sub="Ambiguous / verification" accent="#FFB547" />
              <KpiCard icon={<ShieldAlert className="h-4 w-4 text-[#FF426D]" />} label="Escalated for Review" value={(data.kpis.escalated ?? 0).toLocaleString()} sub="High calibrated risk" accent="#FF426D" />
              <KpiCard icon={<Activity className="h-4 w-4 text-[#B026FF]" />} label="Potentially Abusive" value={(data.kpis.potentially_abusive ?? 0).toLocaleString()} sub="Flagged for human check" accent="#B026FF" />
              <KpiCard icon={<ShieldCheck className="h-4 w-4 text-[#32E6A1]" />} label="Genuine Grievance Rate" value={`${(data.kpis.genuine_grievance_rate ?? 0).toFixed(1)}%`} accent="#32E6A1" />
              <KpiCard icon={<Clock className="h-4 w-4 text-[#2675FF]" />} label="Avg Review Time" value={`${data.kpis.avg_review_time_sec ?? 0}s`} accent="#2675FF" />
              <KpiCard icon={<ShieldCheck className="h-4 w-4 text-[#FF9F43]" />} label="False-Positive Monitor" value={`${(data.kpis.false_positive_rate_pct ?? 0).toFixed(2)}%`} sub="10:1 cost safeguard" accent="#FF9F43" />
            </div>

            {/* Charts Row 1 */}
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 neural-panel rounded-lg p-5">
                <h2 className="font-display text-base font-semibold text-[#F8F5FF] mb-4">Daily Return Volume &amp; Routing Trend</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data.daily_trend || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,43,214,0.14)" />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#B7A9C8" }} tickFormatter={(v) => String(v).slice(5)} />
                      <YAxis tick={{ fontSize: 11, fill: "#B7A9C8" }} />
                      <Tooltip contentStyle={TOOLTIP_STYLE} />
                      <Line type="monotone" dataKey="auto_approve" stroke="#32E6A1" strokeWidth={2} dot={false} name="AUTO-APPROVE" />
                      <Line type="monotone" dataKey="inspect" stroke="#FFB547" strokeWidth={2} dot={false} name="INSPECT" />
                      <Line type="monotone" dataKey="escalate" stroke="#FF426D" strokeWidth={2} dot={false} name="ESCALATE" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="neural-panel rounded-lg p-5">
                <h2 className="font-display text-base font-semibold text-[#F8F5FF] mb-4">Decision Distribution</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={data.decision_distribution || []} dataKey="value" nameKey="name" innerRadius={52} outerRadius={82} paddingAngle={3}>
                        {(data.decision_distribution || []).map((entry) => (
                          <Cell key={entry.name} fill={DECISION_COLORS[entry.name] || "#FF2BD6"} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={TOOLTIP_STYLE} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Charts Row 2 */}
            <div className="grid lg:grid-cols-2 gap-6">
              <div className="neural-panel rounded-lg p-5">
                <h2 className="font-display text-base font-semibold text-[#F8F5FF] mb-4">Product Category Return Patterns</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.category_patterns || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(176,38,255,0.14)" />
                      <XAxis dataKey="category" tick={{ fontSize: 11, fill: "#B7A9C8" }} />
                      <YAxis tick={{ fontSize: 11, fill: "#B7A9C8" }} />
                      <Tooltip contentStyle={TOOLTIP_STYLE} />
                      <Bar dataKey="total" fill="#FF2BD6" radius={[4, 4, 0, 0]} name="Return Volume" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="neural-panel rounded-lg p-5">
                <h2 className="font-display text-base font-semibold text-[#F8F5FF] mb-4">Risk Score Distribution</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.risk_distribution || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(176,38,255,0.14)" />
                      <XAxis dataKey="bucket" tick={{ fontSize: 11, fill: "#B7A9C8" }} />
                      <YAxis tick={{ fontSize: 11, fill: "#B7A9C8" }} />
                      <Tooltip contentStyle={TOOLTIP_STYLE} />
                      <Bar dataKey="count" fill="#B026FF" radius={[4, 4, 0, 0]} name="Requests" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Grievance Categories, Language Mix & Pending Reviews */}
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="neural-panel rounded-lg p-5 space-y-3">
                <h2 className="font-display text-base font-semibold text-[#F8F5FF]">Grievance Categories</h2>
                <div className="space-y-2">
                  {(data.reason_distribution || []).map((g) => (
                    <div key={g.key} className="flex items-center justify-between text-xs p-2.5 rounded bg-[#090611] border border-[#FF2BD6]/20">
                      <span className="text-[#F8F5FF]">{g.reason}</span>
                      <span className="font-mono font-semibold text-[#FF2BD6]">{g.count}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="neural-panel rounded-lg p-5 space-y-3">
                <h2 className="font-display text-base font-semibold text-[#F8F5FF]">Complaint Language Mix</h2>
                <div className="space-y-2">
                  {(data.language_distribution || []).map((lang) => (
                    <div key={lang.language} className="flex items-center justify-between text-xs p-2.5 rounded bg-[#090611] border border-[#B026FF]/20">
                      <span className="text-[#F8F5FF]">{lang.language}</span>
                      <span className="font-mono font-semibold text-[#B026FF]">{lang.count}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="neural-panel rounded-lg p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-semibold text-[#F8F5FF]">Pending Inspections</h2>
                  <Link href="/returns?decision=INSPECT" className="font-mono text-[11px] text-[#FF2BD6] hover:underline">
                    View all
                  </Link>
                </div>
                <div className="space-y-2">
                  {pendingReviews.map((item) => (
                    <Link
                      key={item.request_code}
                      href={`/returns/${item.request_code}`}
                      className="flex items-center justify-between text-xs p-2.5 rounded bg-[#090611] border border-[#FF2BD6]/20 hover:border-[#FF2BD6]/60 transition-colors"
                    >
                      <div>
                        <span className="font-mono font-semibold text-[#F8F5FF]">{item.request_code}</span>
                        <span className="ml-2 text-[#B7A9C8]">{item.category}</span>
                      </div>
                      <span className="font-mono text-[#FFB547]">₹{item.order_value.toLocaleString()}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Judge Demo Scenarios */}
            <div className="neural-panel rounded-lg p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#F8F5FF]">Live Judge Demonstration Scenarios</h2>
                  <p className="text-xs text-[#B7A9C8]">
                    Select any benchmark scenario below to inspect multilingual NLP, calibrated P(abusive), and 3-way routing.
                  </p>
                </div>
                <Link href="/analysis" className="font-mono text-xs text-[#FF2BD6] hover:underline inline-flex items-center gap-1">
                  Open Live Analyzer <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                {demos.map((d) => (
                  <Link
                    key={d.request_code}
                    href={`/returns/${d.request_code}`}
                    className="rounded-lg bg-[#090611] border border-[#FF2BD6]/25 p-4 hover:border-[#FF2BD6]/70 transition-all flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] text-[#FF2BD6]">{d.request_code}</span>
                        <DecisionBadge decision={d.decision} />
                      </div>
                      <div className="text-sm font-semibold text-[#F8F5FF]">{d.demo_scenario}</div>
                      <p className="text-xs text-[#B7A9C8] italic line-clamp-2">&ldquo;{d.reason_text}&rdquo;</p>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#766B87] pt-2 border-t border-white/5">
                      <span className="truncate">{d.detected_language}</span>
                      <span className="text-[#EDE7FF] shrink-0">{(d.calibrated_probability * 100).toFixed(1)}% P(abusive)</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}

function KpiCard({
  icon,
  label,
  value,
  sub,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
  accent: string;
}) {
  return (
    <div className="neural-panel rounded-lg p-4 space-y-1.5 relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-0.5" style={{ backgroundColor: accent }} />
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-[#B7A9C8]">{label}</span>
        {icon}
      </div>
      <div className="font-mono text-2xl font-bold text-[#F8F5FF] tabular-nums">{value}</div>
      {sub && <div className="text-[11px] text-[#766B87]">{sub}</div>}
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: [string, string][];
}) {
  return (
    <div>
      <label className="block font-mono text-[10px] uppercase tracking-wider text-[#B7A9C8] mb-1">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md bg-[#090611] border border-[#B026FF]/35 px-2.5 py-1.5 text-xs text-[#F8F5FF] focus:outline-none focus:border-[#FF2BD6]"
      >
        {options.map(([val, text]) => (
          <option key={val} value={val}>
            {text}
          </option>
        ))}
      </select>
    </div>
  );
}
