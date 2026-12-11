"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Search } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { DecisionBadge } from "@/components/DecisionBadge";
import { API_BASE, apiFetch } from "@/lib/api";

interface ReturnItem {
  request_code: string;
  order_id: string;
  customer_id: string;
  product_name: string;
  category: string;
  order_value: number;
  predicted_grievance: string;
  risk_score: number;
  decision: string;
  review_status: string;
  created_at: string;
}

interface ReturnsResponse {
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
  items: ReturnItem[];
}

export default function ReturnsListPage() {
  const router = useRouter();
  const [data, setData] = useState<ReturnsResponse | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [decision, setDecision] = useState("ALL");
  const [sortBy, setSortBy] = useState("created_at");
  const [sortDir, setSortDir] = useState("desc");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams({
      search,
      category,
      decision,
      sort_by: sortBy,
      sort_dir: sortDir,
      page: String(page),
      page_size: "15",
    });
    apiFetch<ReturnsResponse>(`/api/returns?${params.toString()}`)
      .then((res) => active && setData(res))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [search, category, decision, sortBy, sortDir, page]);

  const exportUrl = `${API_BASE}/api/returns/export?category=${encodeURIComponent(category)}&decision=${encodeURIComponent(decision)}`;

  return (
    <AppShell
      title="RETURNS // INVESTIGATION QUEUE"
      subtitle="Search, filter, sort, export, and inspect return intelligence records"
    >
      <div className="space-y-4">
        <div className="neural-panel rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search className="h-4 w-4 text-[#94A3B8] absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search Return ID, product, or reason..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-[#00E5FF]/25 bg-[#090D18] rounded-md text-[#F8FAFC] placeholder:text-[#94A3B8]/60 focus:outline-none focus:border-[#00E5FF]"
              />
            </div>

            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="rounded-md border border-[#00E5FF]/25 px-3 py-2 text-xs bg-[#090D18] text-[#F8FAFC]"
            >
              <option value="ALL">All Categories</option>
              <option value="Apparel">Apparel</option>
              <option value="Ethnic Wear">Ethnic Wear</option>
              <option value="Footwear">Footwear</option>
              <option value="Outerwear">Outerwear</option>
              <option value="Accessories">Accessories</option>
            </select>

            <select
              value={decision}
              onChange={(e) => {
                setDecision(e.target.value);
                setPage(1);
              }}
              className="rounded-md border border-[#00E5FF]/25 px-3 py-2 text-xs bg-[#090D18] text-[#F8FAFC]"
            >
              <option value="ALL">All Decisions</option>
              <option value="AUTO-APPROVE">AUTO-APPROVE</option>
              <option value="INSPECT">INSPECT</option>
              <option value="ESCALATE">ESCALATE</option>
            </select>

            <select
              value={`${sortBy}:${sortDir}`}
              onChange={(e) => {
                const [sb, sd] = e.target.value.split(":");
                setSortBy(sb);
                setSortDir(sd);
              }}
              className="rounded-md border border-[#00E5FF]/25 px-3 py-2 text-xs bg-[#090D18] text-[#F8FAFC]"
            >
              <option value="created_at:desc">Newest First</option>
              <option value="risk_score:desc">Highest Risk First</option>
              <option value="risk_score:asc">Lowest Risk First</option>
              <option value="order_value:desc">Highest Order Value</option>
            </select>
          </div>

          <a
            href={exportUrl}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#00E5FF]/35 bg-[#172238] text-xs font-mono font-semibold text-[#00E5FF] hover:bg-[#00E5FF]/15"
          >
            <Download className="h-3.5 w-3.5" />
            EXPORT CSV
          </a>
        </div>

        <div className="neural-panel rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#090D18] border-b border-[#00E5FF]/20 text-[#94A3B8] font-mono uppercase text-[11px]">
                <tr>
                  <th className="py-3 px-4">Return ID</th>
                  <th className="py-3 px-4">Order ID</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Value</th>
                  <th className="py-3 px-4">Grievance</th>
                  <th className="py-3 px-4">Risk</th>
                  <th className="py-3 px-4">Decision</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#00E5FF]/10">
                {loading && !data ? (
                  <tr>
                    <td colSpan={11} className="py-8 text-center text-[#94A3B8]">
                      Loading return intelligence records...
                    </td>
                  </tr>
                ) : data?.items.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="py-8 text-center text-[#94A3B8]">
                      No matching return requests found.
                    </td>
                  </tr>
                ) : (
                  data?.items.map((row) => (
                    <tr
                      key={row.request_code}
                      onClick={() => router.push(`/returns/${row.request_code}`)}
                      className="hover:bg-[#172238]/80 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4 font-mono font-semibold text-[#00E5FF]">{row.request_code}</td>
                      <td className="py-3 px-4 font-mono text-[#94A3B8]">{row.order_id}</td>
                      <td className="py-3 px-4 font-mono text-[#94A3B8]">{row.customer_id}</td>
                      <td className="py-3 px-4 font-medium text-[#F8FAFC] max-w-[180px] truncate">{row.product_name}</td>
                      <td className="py-3 px-4 text-[#94A3B8]">{row.category}</td>
                      <td className="py-3 px-4 font-mono font-medium text-[#F8FAFC]">₹{row.order_value.toLocaleString()}</td>
                      <td className="py-3 px-4 text-[#94A3B8] capitalize">{row.predicted_grievance.replace(/_/g, " ")}</td>
                      <td className="py-3 px-4 font-mono font-semibold text-[#F8FAFC]">{row.risk_score.toFixed(1)}</td>
                      <td className="py-3 px-4"><DecisionBadge decision={row.decision} /></td>
                      <td className="py-3 px-4 text-[#94A3B8]">{row.review_status}</td>
                      <td className="py-3 px-4 font-mono text-[#94A3B8]">{row.created_at.slice(0, 10)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {data && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-[#00E5FF]/15 bg-[#090D18] text-xs text-[#94A3B8]">
              <span className="font-mono">
                Page {data.page} / {data.total_pages} ({data.total} requests)
              </span>
              <div className="flex gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded border border-[#00E5FF]/25 bg-[#111B2C] text-[#F8FAFC] disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  disabled={page >= data.total_pages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-3 py-1.5 rounded border border-[#00E5FF]/25 bg-[#111B2C] text-[#F8FAFC] disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
