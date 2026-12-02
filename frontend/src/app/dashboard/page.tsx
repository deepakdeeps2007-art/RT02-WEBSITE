"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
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
  "AUTO-APPROVE": "#25845A",
  INSPECT: "#C58A32",
  ESCALATE: "#C65353",
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [demos, setDemos] = useState<DemoScenario[]>([]);
  const [pendingReviews, setPendingReviews] = useState<RecentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [dateRange, setDateRange] = useState("30d");
  const [category, setCategory] = useState("ALL");
  const [decision, setDecision] = useState("ALL");
  const [reason, setReason] = useState("ALL");
  const [tenure, setTenure] = useState("ALL");
  const [valueBand, setValueBand] = useState("ALL");

  useEffect(() => {
    apiFetch<{ scenarios: DemoScenario[] }>("/api/demo-scenarios")
      .then((res) => setDemos(res.scenarios))
      .catch(() => {});
    apiFetch<{ items: RecentItem[] }>("/api/returns?decision=INSPECT&page_size=5")
      .then((res) => setPendingReviews(res.items))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams({
      date_range: dateRange,
      category,
      decision,
      reason,
      tenure,
    });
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
      title="Retail Operations Dashboard"
      subtitle="Live return routing, grievance distribution, and false-positive protection"
    >
      <div className="space-y-6">
        {/* Filters */}
        <div className="bg-white border border-[#DCE5E1] rounded-lg p-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-[#68736F] uppercase mb-1">Date Range</label>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="w-full rounded-md border border-[#DCE5E1] px-2.5 py-1.5 text-xs bg-white text-[#202724]"
            >
              <option value="7d">Last 7 Days</option>
              <option value="14d">Last 14 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#68736F] uppercase mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-md border border-[#DCE5E1] px-2.5 py-1.5 text-xs bg-white text-[#202724]"
            >
              <option value="ALL">All Categories</option>
              {(data?.filter_options.categories || []).map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#68736F] uppercase mb-1">Decision</label>
            <select
              value={decision}
              onChange={(e) => setDecision(e.target.value)}
              className="w-full rounded-md border border-[#DCE5E1] px-2.5 py-1.5 text-xs bg-white text-[#202724]"
            >
              <option value="ALL">All Decisions</option>
              <option value="AUTO-APPROVE">AUTO-APPROVE</option>
              <option value="INSPECT">INSPECT</option>
              <option value="ESCALATE">ESCALATE</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#68736F] uppercase mb-1">Return Reason</label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-md border border-[#DCE5E1] px-2.5 py-1.5 text-xs bg-white text-[#202724]"
            >
              <option value="ALL">All Reasons</option>
              <option value="genuine_quality">Genuine Quality</option>
              <option value="genuine_fit">Genuine Fit</option>
              <option value="genuine_wrong_item">Wrong Item</option>
              <option value="high_scrutiny_claim">High-Scrutiny Claim</option>
              <option value="unclear_or_other">Unclear / Ambiguous</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#68736F] uppercase mb-1">Customer Tenure</label>
            <select
              value={tenure}
              onChange={(e) => setTenure(e.target.value)}
              className="w-full rounded-md border border-[#DCE5E1] px-2.5 py-1.5 text-xs bg-white text-[#202724]"
            >
              <option value="ALL">All Tenures</option>
              <option value="new">New (&le; 30 days)</option>
              <option value="established">Established (&gt; 30 days)</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#68736F] uppercase mb-1">Order Value</label>
            <select
              value={valueBand}
              onChange={(e) => setValueBand(e.target.value)}
              className="w-full rounded-md border border-[#DCE5E1] px-2.5 py-1.5 text-xs bg-white text-[#202724]"
            >
              <option value="ALL">All Values</option>
              <option value="low">Low (&lt; ₹800)</option>
              <option value="mid">Mid (₹800 – ₹2,499)</option>
              <option value="high">High (&ge; ₹2,500)</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="rounded-md border border-[#C65353]/40 bg-[#C65353]/10 p-4 text-sm text-[#C65353]">
            Failed to load dashboard: {error}
          </div>
        )}

        {loading && !data ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-24 rounded-lg bg-white border border-[#DCE5E1] animate-pulse" />
            ))}
          </div>
        ) : data ? (
          <>
            {/* 8 KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <KpiCard label="Total Return Requests" value={data.kpis.total_requests.toLocaleString()} accent="text-[#B0883D]" />
              <KpiCard label="AUTO-APPROVE" value={data.kpis.auto_approved.toLocaleString()} accent="text-[#25845A]" />
              <KpiCard label="INSPECT Queue" value={data.kpis.inspect.toLocaleString()} accent="text-[#C58A32]" />
              <KpiCard label="ESCALATE Queue" value={data.kpis.escalated.toLocaleString()} accent="text-[#C65353]" />
              <KpiCard label="High-Risk Requests (>=60)" value={data.kpis.high_risk_count.toLocaleString()} />
              <KpiCard label="Genuine Grievance Rate" value={`${data.kpis.genuine_grievance_rate}%`} accent="text-[#25845A]" />
              <KpiCard label="Avg Review Time" value={`${data.kpis.avg_review_time_sec}s`} accent="text-[#647F91]" />
              <KpiCard
                label="False-Positive Monitor (Test)"
                value={`${data.kpis.false_positive_rate_pct}%`}
                accent={data.kpis.false_positive_rate_pct <= 5 ? "text-[#25845A]" : "text-[#C65353]"}
              />
            </div>

            {/* Charts Row 1 */}
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white border border-[#DCE5E1] rounded-lg p-5">
                <h2 className="font-serif text-lg font-semibold text-[#202724] mb-4">Daily Return Volume &amp; Routing Trend</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.daily_trend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#DCE5E1" />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#68736F" }} />
                      <YAxis tick={{ fontSize: 11, fill: "#68736F" }} />
                      <Tooltip />
                      <Area type="monotone" dataKey="auto_approve" stackId="1" stroke="#25845A" fill="#25845A" fillOpacity={0.18} name="Auto-Approve" />
                      <Area type="monotone" dataKey="inspect" stackId="1" stroke="#C58A32" fill="#C58A32" fillOpacity={0.22} name="Inspect" />
                      <Area type="monotone" dataKey="escalate" stackId="1" stroke="#C65353" fill="#C65353" fillOpacity={0.22} name="Escalate" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white border border-[#DCE5E1] rounded-lg p-5">
                <h2 className="font-serif text-lg font-semibold text-[#202724] mb-4">Decision Distribution</h2>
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
                          <Cell key={entry.name} fill={DECISION_COLORS[entry.name] || "#D9B061"} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Charts Row 2 */}
            <div className="grid lg:grid-cols-2 gap-6">
              <div className="bg-white border border-[#DCE5E1] rounded-lg p-5">
                <h2 className="font-serif text-lg font-semibold text-[#202724] mb-4">
                  Category Patterns: Genuine vs. Escalated
                </h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.category_patterns}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#DCE5E1" />
                      <XAxis dataKey="category" tick={{ fontSize: 11, fill: "#68736F" }} />
                      <YAxis tick={{ fontSize: 11, fill: "#68736F" }} />
                      <Tooltip />
                      <Bar dataKey="genuine" fill="#25845A" name="Genuine" />
                      <Bar dataKey="abusive_or_escalated" fill="#C65353" name="Escalated / High-Scrutiny" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white border border-[#DCE5E1] rounded-lg p-5">
                <h2 className="font-serif text-lg font-semibold text-[#202724] mb-4">Risk Score Distribution (0–100)</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.risk_distribution}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#DCE5E1" />
                      <XAxis dataKey="bucket" tick={{ fontSize: 11, fill: "#68736F" }} />
                      <YAxis tick={{ fontSize: 11, fill: "#68736F" }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#D9B061" name="Requests" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Grievance Categories, Language Distribution & Pending Reviews */}
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="bg-white border border-[#DCE5E1] rounded-lg p-5 space-y-3">
                <h2 className="font-serif text-lg font-semibold text-[#202724]">Grievance Categories</h2>
                <div className="space-y-2">
                  {data.reason_distribution.map((r) => (
                    <div key={r.key} className="flex items-center justify-between text-xs p-2.5 rounded bg-[#F1F6F4] border border-[#DCE5E1]">
                      <span className="font-medium text-[#202724]">{r.reason}</span>
                      <span className="font-semibold text-[#B0883D]">{r.count}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-[#DCE5E1] rounded-lg p-5 space-y-3">
                <h2 className="font-serif text-lg font-semibold text-[#202724]">Complaint Language Mix</h2>
                <div className="space-y-2">
                  {data.language_distribution.map((l) => (
                    <div key={l.language} className="flex items-center justify-between text-xs p-2.5 rounded bg-[#F1F6F4] border border-[#DCE5E1]">
                      <span className="font-medium text-[#202724]">{l.language}</span>
                      <span className="font-semibold text-[#647F91]">{l.count}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-[#DCE5E1] rounded-lg p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-lg font-semibold text-[#202724]">Pending Human Reviews</h2>
                  <Link href="/returns" className="text-xs font-semibold text-[#B0883D] hover:underline">
                    View all
                  </Link>
                </div>
                <div className="space-y-2">
                  {pendingReviews.map((item) => (
                    <Link
                      key={item.request_code}
                      href={`/returns/${item.request_code}`}
                      className="flex items-center justify-between gap-2 text-xs p-2.5 rounded bg-[#F1F6F4] border border-[#DCE5E1] hover:border-[#D9B061]"
                    >
                      <div className="min-w-0">
                        <span className="font-semibold text-[#202724]">{item.request_code}</span>
                        <span className="text-[#68736F] ml-2 truncate">{item.product_name}</span>
                      </div>
                      <DecisionBadge decision={item.decision} />
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Judge Demo Scenarios */}
            {demos.length > 0 && (
              <div className="bg-white border border-[#DCE5E1] rounded-lg p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-lg font-semibold text-[#202724]">
                    Judge Demonstration Scenarios (Synthetic Illustrative Records)
                  </h2>
                  <Link href="/analysis" className="text-xs font-semibold text-[#B0883D] hover:underline inline-flex items-center gap-1">
                    Open Live Analyzer <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {demos.map((sc) => (
                    <Link
                      key={sc.request_code}
                      href={`/returns/${sc.request_code}`}
                      className="p-3.5 rounded-md border border-[#DCE5E1] bg-[#F1F6F4] hover:border-[#D9B061] space-y-1.5 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-semibold text-[#202724]">{sc.request_code}</span>
                        <DecisionBadge decision={sc.decision} />
                      </div>
                      <div className="text-xs font-medium text-[#202724] line-clamp-1">{sc.demo_scenario}</div>
                      <div className="text-[11px] text-[#68736F] line-clamp-2 italic">&ldquo;{sc.reason_text}&rdquo;</div>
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

function KpiCard({ label, value, accent = "text-[#202724]" }: { label: string; value: string; accent?: string }) {
  return (
    <div className="bg-white border border-[#DCE5E1] rounded-lg p-4">
      <div className="text-xs font-medium text-[#68736F]">{label}</div>
      <div className={`mt-1.5 text-2xl font-bold tracking-tight ${accent}`}>{value}</div>
    </div>
  );
}
