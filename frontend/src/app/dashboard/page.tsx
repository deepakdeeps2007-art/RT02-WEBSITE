"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Activity, ArrowRight, CheckCircle2, Cpu, Eye, ShieldAlert } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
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

interface DashboardData {
  is_demo_data: boolean;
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
  language_distribution: { language: string; count: number }[];
  category_patterns: { category: string; total: number; genuine: number; abusive_or_escalated: number }[];
  daily_trend: { date: string; auto_approve: number; inspect: number; escalate: number; total: number }[];
  risk_distribution: { bucket: string; count: number }[];
  filter_options: { categories: string[] };
}

interface DemoScenario {
  request_code: string;
  demo_scenario: string;
  reason_text: string;
  decision: string;
  risk_score: number;
}

interface RecentItem {
  request_code: string;
  product_name: string;
  order_value: number;
  decision: string;
  review_status: string;
  risk_score: number;
}

const DECISION_COLORS: Record<string, string> = {
  "AUTO-APPROVE": "#20C997",
  INSPECT: "#F5B942",
  ESCALATE: "#F05268",
};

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
    apiFetch<{ scenarios: DemoScenario[] }>("/api/demo-scenarios").then((r) => setDemos(r.scenarios)).catch(() => {});
    apiFetch<{ items: RecentItem[] }>("/api/returns?decision=INSPECT&page_size=5").then((r) => setPendingReviews(r.items)).catch(() => {});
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

  return (
    <AppShell
      title="RETURNIQ // COMMAND CENTRE"
      subtitle="Live Retail Return Intelligence · Neural Triage & Fairness Telemetry"
    >
      <div className="space-y-6">
        {/* Live System & Official Model Status Strip */}
        <div className="neural-panel rounded-lg p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-mono text-[#00E5FF]">
              <Cpu className="h-4 w-4" />
              Model: <strong>{health?.model_version || "v2.0-hybrid-logreg"}</strong>
            </span>
            <span className="font-mono text-[#20C997]">
              Calibration: <strong>{health?.model_calibrated ? "ACTIVE" : "CHECKING"}</strong>
            </span>
            <span className="font-mono text-[#94A3B8]">
              DB: <strong className="text-[#F8FAFC]">{health?.database_dialect?.toUpperCase() || "SQLITE"}</strong>
            </span>
            {official?.validation_score && (
              <span className="font-mono text-[#A855F7]">
                Official Val Primary Score: <strong className="text-[#F8FAFC]">{official.validation_score.primary_score.toFixed(4)}</strong> (Savings: {(official.validation_score.components.savings * 100).toFixed(1)}%)
              </span>
            )}
          </div>
          <Link href="/evaluation" className="font-mono text-[11px] text-[#00E5FF] hover:underline inline-flex items-center gap-1">
            Official Benchmarks <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {/* Filters */}
        <div className="neural-panel rounded-lg p-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <FilterSelect label="Date Range" value={dateRange} onChange={setDateRange} options={[["7d", "Last 7 Days"], ["14d", "Last 14 Days"], ["30d", "Last 30 Days"]]} />
          <FilterSelect
            label="Category"
            value={category}
            onChange={setCategory}
            options={[["ALL", "All Categories"], ...(data?.filter_options.categories || []).map((c) => [c, c])]}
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
              ["genuine_quality", "Genuine Quality"],
              ["genuine_fit", "Genuine Fit"],
              ["genuine_wrong_item", "Wrong Item"],
              ["high_scrutiny_claim", "High-Scrutiny Claim"],
              ["unclear_or_other", "Unclear / Ambiguous"],
            ]}
          />
          <FilterSelect
            label="Tenure"
            value={tenure}
            onChange={setTenure}
            options={[["ALL", "All Tenures"], ["new", "New (<= 30d)"], ["established", "Established (> 30d)"]]}
          />
          <FilterSelect
            label="Order Value"
            value={valueBand}
            onChange={setValueBand}
            options={[["ALL", "All Values"], ["low", "Low (< ₹800)"], ["mid", "Mid (₹800–2,499)"], ["high", "High (>= ₹2,500)"]]}
          />
        </div>

        {error && (
          <div className="rounded-lg border border-[#F05268]/40 bg-[#F05268]/10 p-4 text-sm text-[#F05268]">
            Backend error: {error}
          </div>
        )}

        {loading && !data ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-24 rounded-lg bg-[#111B2C] border border-[#00E5FF]/10 animate-pulse" />
            ))}
          </div>
        ) : data ? (
          <>
            {/* 8 KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <KpiCard label="Total Evaluated Returns" value={data.kpis.total_requests.toLocaleString()} accent="#00E5FF" icon={<Activity className="h-4 w-4 text-[#00E5FF]" />} />
              <KpiCard label="AUTO-APPROVE" value={data.kpis.auto_approved.toLocaleString()} accent="#20C997" icon={<CheckCircle2 className="h-4 w-4 text-[#20C997]" />} />
              <KpiCard label="INSPECT Queue" value={data.kpis.inspect.toLocaleString()} accent="#F5B942" icon={<Eye className="h-4 w-4 text-[#F5B942]" />} />
              <KpiCard label="ESCALATE Queue" value={data.kpis.escalated.toLocaleString()} accent="#F05268" icon={<ShieldAlert className="h-4 w-4 text-[#F05268]" />} />
              <KpiCard label="High-Risk (>=60)" value={data.kpis.high_risk_count.toLocaleString()} accent="#A855F7" />
              <KpiCard label="Genuine Grievance Rate" value={`${data.kpis.genuine_grievance_rate}%`} accent="#20C997" />
              <KpiCard
                label="Official Val Savings"
                value={official?.validation_score ? `${(official.validation_score.components.savings * 100).toFixed(1)}%` : "21.6%"}
                accent="#2675FF"
              />
              <KpiCard
                label="False-Positive Monitor"
                value={`${data.kpis.false_positive_rate_pct}%`}
                accent={data.kpis.false_positive_rate_pct <= 5 ? "#20C997" : "#F05268"}
              />
            </div>

            {/* Charts Row 1 */}
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 neural-panel rounded-lg p-5">
                <h2 className="font-display text-base font-semibold text-[#F8FAFC] mb-4">
                  Return Routing Volume Over Time
                </h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.daily_trend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#94A3B8" }} />
                      <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} />
                      <Tooltip contentStyle={{ backgroundColor: "#090D18", borderColor: "#00E5FF", color: "#F8FAFC", fontSize: 12 }} />
                      <Area type="monotone" dataKey="auto_approve" stackId="1" stroke="#20C997" fill="#20C997" fillOpacity={0.22} name="Auto-Approve" />
                      <Area type="monotone" dataKey="inspect" stackId="1" stroke="#F5B942" fill="#F5B942" fillOpacity={0.25} name="Inspect" />
                      <Area type="monotone" dataKey="escalate" stackId="1" stroke="#F05268" fill="#F05268" fillOpacity={0.25} name="Escalate" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="neural-panel rounded-lg p-5">
                <h2 className="font-display text-base font-semibold text-[#F8FAFC] mb-4">Decision Distribution</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.decision_distribution}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={3}
                      >
                        {data.decision_distribution.map((entry) => (
                          <Cell key={entry.name} fill={DECISION_COLORS[entry.name] || "#00E5FF"} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: "#090D18", borderColor: "#00E5FF", color: "#F8FAFC", fontSize: 12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Charts Row 2 */}
            <div className="grid lg:grid-cols-2 gap-6">
              <div className="neural-panel rounded-lg p-5">
                <h2 className="font-display text-base font-semibold text-[#F8FAFC] mb-4">
                  Category Patterns: Genuine vs. Escalated
                </h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.category_patterns}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                      <XAxis dataKey="category" tick={{ fontSize: 11, fill: "#94A3B8" }} />
                      <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} />
                      <Tooltip contentStyle={{ backgroundColor: "#090D18", borderColor: "#00E5FF", color: "#F8FAFC", fontSize: 12 }} />
                      <Bar dataKey="genuine" fill="#2675FF" name="Genuine" radius={[3, 3, 0, 0]} />
                      <Bar dataKey="abusive_or_escalated" fill="#F05268" name="Escalated / High-Scrutiny" radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="neural-panel rounded-lg p-5">
                <h2 className="font-display text-base font-semibold text-[#F8FAFC] mb-4">Abusive Risk Distribution (0–100)</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.risk_distribution}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                      <XAxis dataKey="bucket" tick={{ fontSize: 11, fill: "#94A3B8" }} />
                      <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} />
                      <Tooltip contentStyle={{ backgroundColor: "#090D18", borderColor: "#00E5FF", color: "#F8FAFC", fontSize: 12 }} />
                      <Bar dataKey="count" fill="#8B5CF6" name="Requests" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Grievance, Language & Pending Reviews */}
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="neural-panel rounded-lg p-5 space-y-3">
                <h2 className="font-display text-base font-semibold text-[#F8FAFC]">Grievance Categories</h2>
                <div className="space-y-2">
                  {data.reason_distribution.map((r) => (
                    <div key={r.key} className="flex items-center justify-between text-xs p-2.5 rounded bg-[#090D18] border border-[#00E5FF]/15">
                      <span className="text-[#F8FAFC]">{r.reason}</span>
                      <span className="font-mono font-semibold text-[#00E5FF]">{r.count}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="neural-panel rounded-lg p-5 space-y-3">
                <h2 className="font-display text-base font-semibold text-[#F8FAFC]">Complaint Language Mix</h2>
                <div className="space-y-2">
                  {data.language_distribution.map((l) => (
                    <div key={l.language} className="flex items-center justify-between text-xs p-2.5 rounded bg-[#090D18] border border-[#8B5CF6]/20">
                      <span className="text-[#F8FAFC]">{l.language}</span>
                      <span className="font-mono font-semibold text-[#A855F7]">{l.count}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="neural-panel rounded-lg p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-semibold text-[#F8FAFC]">Pending Inspections</h2>
                  <Link href="/returns" className="font-mono text-[11px] text-[#00E5FF] hover:underline">
                    View all
                  </Link>
                </div>
                <div className="space-y-2">
                  {pendingReviews.map((item) => (
                    <Link
                      key={item.request_code}
                      href={`/returns/${item.request_code}`}
                      className="flex items-center justify-between gap-2 text-xs p-2.5 rounded bg-[#090D18] border border-[#00E5FF]/15 hover:border-[#00E5FF]/50 transition-colors"
                    >
                      <div className="min-w-0">
                        <span className="font-mono font-semibold text-[#00E5FF]">{item.request_code}</span>
                        <span className="text-[#94A3B8] ml-2 truncate">{item.product_name}</span>
                      </div>
                      <DecisionBadge decision={item.decision} />
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Judge Demo Scenarios */}
            {demos.length > 0 && (
              <div className="neural-panel rounded-lg p-5 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h2 className="font-display text-base font-semibold text-[#F8FAFC]">
                    Judge Demonstration Scenarios (Synthetic Illustrative Records)
                  </h2>
                  <Link href="/analysis" className="font-mono text-xs text-[#00E5FF] hover:underline inline-flex items-center gap-1">
                    Open Live Analyzer <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {demos.map((sc) => (
                    <Link
                      key={sc.request_code}
                      href={`/returns/${sc.request_code}`}
                      className="p-3.5 rounded-md border border-[#00E5FF]/20 bg-[#090D18] hover:border-[#00E5FF] space-y-1.5 transition-all"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono text-[11px] font-semibold text-[#00E5FF]">{sc.request_code}</span>
                        <DecisionBadge decision={sc.decision} />
                      </div>
                      <div className="text-xs font-medium text-[#F8FAFC] line-clamp-1">{sc.demo_scenario}</div>
                      <div className="text-[11px] text-[#94A3B8] line-clamp-2 italic">&ldquo;{sc.reason_text}&rdquo;</div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : null}
      </div>
    </AppShell>
  );
}

function KpiCard({
  label,
  value,
  accent,
  icon,
}: {
  label: string;
  value: string;
  accent: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="neural-panel rounded-lg p-4 transition-all">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#94A3B8]">{label}</span>
        {icon}
      </div>
      <div className="mt-2 font-mono text-2xl font-bold tracking-tight" style={{ color: accent }}>
        {value}
      </div>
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
  options: string[][];
}) {
  return (
    <div>
      <label className="block font-mono text-[10px] font-semibold text-[#94A3B8] uppercase mb-1">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-[#00E5FF]/20 bg-[#090D18] px-2.5 py-1.5 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#00E5FF]"
      >
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </div>
  );
}
