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
  "AUTO-APPROVE": "#278768",
  INSPECT: "#C18A35",
  ESCALATE: "#C34D4D",
};

const TOOLTIP_STYLE = {
  backgroundColor: "#FFFFFF",
  border: "1px solid #F4D9A0",
  borderRadius: "8px",
  color: "#171717",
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
      title="Operations Command Centre"
      subtitle="Live Retail Return Intelligence · 3D Decision Matrix & Cost-Sensitive Triage"
    >
      <div className="space-y-6">
        {/* Live System & Official Model Status Strip */}
        <div className="luxury-panel rounded-lg p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-mono text-[#171717]">
              <Cpu className="h-4 w-4 text-[#D9B061]" />
              Model: <strong>{health?.model_version || "v2.0-hybrid-logreg"}</strong>
            </span>
            <span className="font-mono text-[#278768]">
              Calibration: <strong>{health?.model_calibrated ? "ACTIVE" : "CHECKING"}</strong>
            </span>
            <span className="font-mono text-[#69716D]">
              DB: <strong className="text-[#171717]">{health?.database_dialect?.toUpperCase() || "SQLITE"}</strong>
            </span>
            {official?.validation_score && (
              <span className="font-mono text-[#5B4632]">
                Official Val Primary Score: <strong className="text-[#171717]">{official.validation_score.primary_score.toFixed(4)}</strong> (Savings: {(official.validation_score.components.savings * 100).toFixed(1)}%)
              </span>
            )}
          </div>
          <Link href="/evaluation" className="font-mono text-[11px] text-[#5B4632] hover:text-[#171717] inline-flex items-center gap-1">
            Official Benchmarks <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {/* 3D Decision Matrix */}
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
        <div className="luxury-panel rounded-lg p-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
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
          <div className="rounded-lg border border-[#C34D4D]/40 bg-[#C34D4D]/10 p-4 text-sm text-[#C34D4D]">
            Unable to load dashboard telemetry: {error}
          </div>
        )}

        {loading || !data ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-24 rounded-lg bg-[#FFFFFF] border border-[#E7E2D8] animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            {/* 8 KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <KpiCard icon={<FileSearch className="h-4 w-4 text-[#D9B061]" />} label="Total Return Requests" value={(data.kpis.total_requests ?? 0).toLocaleString()} accent="#D9B061" />
              <KpiCard icon={<CheckCircle2 className="h-4 w-4 text-[#278768]" />} label="Auto-Approved" value={(data.kpis.auto_approved ?? 0).toLocaleString()} sub={`${Math.round(((data.kpis.auto_approved ?? 0) / Math.max(data.kpis.total_requests ?? 1, 1)) * 100)}% frictionless`} accent="#278768" />
              <KpiCard icon={<AlertTriangle className="h-4 w-4 text-[#C18A35]" />} label="Requiring Inspection" value={(data.kpis.inspect ?? 0).toLocaleString()} sub="Ambiguous / verification" accent="#C18A35" />
              <KpiCard icon={<ShieldAlert className="h-4 w-4 text-[#C34D4D]" />} label="Escalated for Review" value={(data.kpis.escalated ?? 0).toLocaleString()} sub="High calibrated risk" accent="#C34D4D" />
              <KpiCard icon={<Activity className="h-4 w-4 text-[#252725]" />} label="Potentially Abusive" value={(data.kpis.potentially_abusive ?? 0).toLocaleString()} sub="Flagged for human check" accent="#252725" />
              <KpiCard icon={<ShieldCheck className="h-4 w-4 text-[#278768]" />} label="Genuine Grievance Rate" value={`${(data.kpis.genuine_grievance_rate ?? 0).toFixed(1)}%`} accent="#278768" />
              <KpiCard icon={<Clock className="h-4 w-4 text-[#5B4632]" />} label="Avg Review Time" value={`${data.kpis.avg_review_time_sec ?? 0}s`} accent="#B99552" />
              <KpiCard icon={<ShieldCheck className="h-4 w-4 text-[#D9B061]" />} label="False-Positive Monitor" value={`${(data.kpis.false_positive_rate_pct ?? 0).toFixed(2)}%`} sub="10:1 cost safeguard" accent="#D9B061" />
            </div>

            {/* Charts Row 1 */}
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 luxury-panel rounded-lg p-5">
                <h2 className="font-heading text-base font-semibold text-[#171717] mb-4">Daily Return Volume &amp; Routing Trend</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data.daily_trend || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E7E2D8" />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#69716D" }} tickFormatter={(v) => String(v).slice(5)} />
                      <YAxis tick={{ fontSize: 11, fill: "#69716D" }} />
                      <Tooltip contentStyle={TOOLTIP_STYLE} />
                      <Line type="monotone" dataKey="auto_approve" stroke="#278768" strokeWidth={2} dot={false} name="AUTO-APPROVE" />
                      <Line type="monotone" dataKey="inspect" stroke="#C18A35" strokeWidth={2} dot={false} name="INSPECT" />
                      <Line type="monotone" dataKey="escalate" stroke="#C34D4D" strokeWidth={2} dot={false} name="ESCALATE" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="luxury-panel rounded-lg p-5">
                <h2 className="font-heading text-base font-semibold text-[#171717] mb-4">Decision Distribution</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={data.decision_distribution || []} dataKey="value" nameKey="name" innerRadius={52} outerRadius={82} paddingAngle={3}>
                        {(data.decision_distribution || []).map((entry) => (
                          <Cell key={entry.name} fill={DECISION_COLORS[entry.name] || "#D9B061"} />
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
              <div className="luxury-panel rounded-lg p-5">
                <h2 className="font-heading text-base font-semibold text-[#171717] mb-4">Product Category Return Patterns</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.category_patterns || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E7E2D8" />
                      <XAxis dataKey="category" tick={{ fontSize: 11, fill: "#69716D" }} />
                      <YAxis tick={{ fontSize: 11, fill: "#69716D" }} />
                      <Tooltip contentStyle={TOOLTIP_STYLE} />
                      <Bar dataKey="total" fill="#D9B061" radius={[4, 4, 0, 0]} name="Return Volume" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="luxury-panel rounded-lg p-5">
                <h2 className="font-heading text-base font-semibold text-[#171717] mb-4">Risk Score Distribution</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.risk_distribution || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E7E2D8" />
                      <XAxis dataKey="bucket" tick={{ fontSize: 11, fill: "#69716D" }} />
                      <YAxis tick={{ fontSize: 11, fill: "#69716D" }} />
                      <Tooltip contentStyle={TOOLTIP_STYLE} />
                      <Bar dataKey="count" fill="#252725" radius={[4, 4, 0, 0]} name="Requests" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Grievance Categories, Language Mix & Pending Reviews */}
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="luxury-panel rounded-lg p-5 space-y-3">
                <h2 className="font-heading text-base font-semibold text-[#171717]">Grievance Categories</h2>
                <div className="space-y-2">
                  {(data.reason_distribution || []).map((g) => (
                    <div key={g.key} className="flex items-center justify-between text-xs p-2.5 rounded bg-[#F8F8F4] border border-[#E7E2D8]">
                      <span className="text-[#171717]">{g.reason}</span>
                      <span className="font-mono font-semibold text-[#5B4632]">{g.count}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="luxury-panel rounded-lg p-5 space-y-3">
                <h2 className="font-heading text-base font-semibold text-[#171717]">Complaint Language Mix</h2>
                <div className="space-y-2">
                  {(data.language_distribution || []).map((lang) => (
                    <div key={lang.language} className="flex items-center justify-between text-xs p-2.5 rounded bg-[#F8F8F4] border border-[#E7E2D8]">
                      <span className="text-[#171717]">{lang.language}</span>
                      <span className="font-mono font-semibold text-[#252725]">{lang.count}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="luxury-panel rounded-lg p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading text-base font-semibold text-[#171717]">Pending Inspections</h2>
                  <Link href="/returns?decision=INSPECT" className="font-mono text-[11px] text-[#5B4632] hover:text-[#171717]">
                    View all
                  </Link>
                </div>
                <div className="space-y-2">
                  {pendingReviews.map((item) => (
                    <Link
                      key={item.request_code}
                      href={`/returns/${item.request_code}`}
                      className="flex items-center justify-between text-xs p-2.5 rounded bg-[#F8F8F4] border border-[#E7E2D8] hover:border-[#D9B061] transition-colors"
                    >
                      <div>
                        <span className="font-mono font-semibold text-[#171717]">{item.request_code}</span>
                        <span className="ml-2 text-[#69716D]">{item.category}</span>
                      </div>
                      <span className="font-mono text-[#C18A35] font-semibold">₹{item.order_value.toLocaleString()}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Judge Demo Scenarios */}
            <div className="luxury-panel rounded-lg p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-serif text-xl font-semibold text-[#171717]">Live Judge Demonstration Scenarios</h2>
                  <p className="text-xs text-[#69716D]">
                    Select any benchmark scenario below to inspect multilingual NLP, calibrated P(abusive), and 3-way routing.
                  </p>
                </div>
                <Link href="/analysis" className="font-mono text-xs text-[#5B4632] hover:text-[#171717] inline-flex items-center gap-1">
                  Open Live Analyzer <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                {demos.map((d) => (
                  <Link
                    key={d.request_code}
                    href={`/returns/${d.request_code}`}
                    className="rounded-lg bg-[#F8F8F4] border border-[#E7E2D8] p-4 hover:border-[#D9B061] transition-all flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] text-[#5B4632] font-semibold">{d.request_code}</span>
                        <DecisionBadge decision={d.decision} />
                      </div>
                      <div className="text-sm font-semibold text-[#171717]">{d.demo_scenario}</div>
                      <p className="text-xs text-[#69716D] italic line-clamp-2">&ldquo;{d.reason_text}&rdquo;</p>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#69716D] pt-2 border-t border-[#E7E2D8]">
                      <span className="truncate">{d.detected_language}</span>
                      <span className="text-[#171717] font-semibold shrink-0">{(d.calibrated_probability * 100).toFixed(1)}% P(abusive)</span>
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
    <div className="luxury-panel rounded-lg p-4 space-y-1.5 relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-0.5" style={{ backgroundColor: accent }} />
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-[#69716D]">{label}</span>
        {icon}
      </div>
      <div className="font-mono text-2xl font-bold text-[#171717] tabular-nums">{value}</div>
      {sub && <div className="text-[11px] text-[#69716D]">{sub}</div>}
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
      <label className="block font-mono text-[10px] uppercase tracking-wider text-[#69716D] mb-1">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md bg-[#F8F8F4] border border-[#E7E2D8] px-2.5 py-1.5 text-xs text-[#171717] focus:outline-none focus:border-[#D9B061]"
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
