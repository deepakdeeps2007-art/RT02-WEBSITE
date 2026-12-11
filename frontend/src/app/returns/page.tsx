"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Download, Search } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { DecisionBadge } from "@/components/DecisionBadge";
import { API_BASE, apiFetch } from "@/lib/api";

const RiskScanner3D = dynamic(
  () => import("@/components/three/RiskScanner3D").then((m) => m.RiskScanner3D),
  { ssr: false }
);

interface ReturnRow {
  request_code: string;
  order_id: string;
  customer_code: string;
  product_name: string;
  category: string;
  order_value: number;
  reason_text: string;
  predicted_grievance: string;
  risk_score: number;
  confidence_score: number;
  decision: string;
  review_status: string;
  created_at: string;
}

interface ReturnsResponse {
  items: ReturnRow[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export default function ReturnsListPage() {
  const [data, setData] = useState<ReturnsResponse | null>(null);
  const [selectedRow, setSelectedRow] = useState<ReturnRow | null>(null);
  const [search, setSearch] = useState("");
  const [decision, setDecision] = useState("ALL");
  const [category, setCategory] = useState("ALL");
  const [sortBy, setSortBy] = useState("created_at");
  const [sortDir, setSortDir] = useState("desc");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const params = new URLSearchParams({
      search,
      decision,
      category,
      sort_by: sortBy,
      sort_dir: sortDir,
      page: String(page),
      page_size: "15",
    });
    apiFetch<ReturnsResponse>(`/api/returns?${params.toString()}`)
      .then((res) => {
        setData(res);
        setSelectedRow((prev) =>
          prev && res.items.some((i) => i.request_code === prev.request_code)
            ? prev
            : res.items[0] || null
        );
      })
      .catch(() => {});
  }, [search, decision, category, sortBy, sortDir, page]);

  const exportUrl = `${API_BASE}/api/returns/export?search=${encodeURIComponent(search)}&decision=${decision}&category=${encodeURIComponent(category)}`;

  return (
    <AppShell
      title="RETURN INVESTIGATION // SCANNER"
      subtitle="Interactive 3D risk scanner paired with searchable, filterable return triage queue"
    >
      <div className="space-y-5">
        <RiskScanner3D item={selectedRow} />

        {/* Controls */}
        <div className="neural-panel rounded-lg p-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="h-4 w-4 text-[#766B87] absolute left-3 top-2.5" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search Return ID, Customer, Product, or Reason..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#090611] border border-[#B026FF]/35 rounded-md text-[#F8F5FF] placeholder:text-[#766B87] focus:outline-none focus:border-[#FF2BD6]"
            />
          </div>

          <select
            value={decision}
            onChange={(e) => {
              setDecision(e.target.value);
              setPage(1);
            }}
            className="bg-[#090611] border border-[#B026FF]/35 rounded-md px-3 py-2 text-xs text-[#F8F5FF] focus:outline-none focus:border-[#FF2BD6]"
          >
            <option value="ALL">All Decisions</option>
            <option value="AUTO-APPROVE">AUTO-APPROVE</option>
            <option value="INSPECT">INSPECT</option>
            <option value="ESCALATE">ESCALATE</option>
          </select>

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="bg-[#090611] border border-[#B026FF]/35 rounded-md px-3 py-2 text-xs text-[#F8F5FF] focus:outline-none focus:border-[#FF2BD6]"
          >
            <option value="ALL">All Categories</option>
            <option value="Apparel">Apparel</option>
            <option value="Ethnic Wear">Ethnic Wear</option>
            <option value="Footwear">Footwear</option>
            <option value="Outerwear">Outerwear</option>
            <option value="Accessories">Accessories</option>
          </select>

          <select
            value={`${sortBy}:${sortDir}`}
            onChange={(e) => {
              const [sb, sd] = e.target.value.split(":");
              setSortBy(sb);
              setSortDir(sd);
            }}
            className="bg-[#090611] border border-[#B026FF]/35 rounded-md px-3 py-2 text-xs text-[#F8F5FF] focus:outline-none focus:border-[#FF2BD6]"
          >
            <option value="created_at:desc">Newest First</option>
            <option value="risk_score:desc">Highest Risk First</option>
            <option value="order_value:desc">Highest Value First</option>
          </select>

          <a
            href={exportUrl}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[#FF2BD6]/40 bg-[#FF2BD6]/15 text-xs font-mono font-medium text-[#F8F5FF] hover:bg-[#FF2BD6]/25 transition-colors"
          >
            <Download className="h-3.5 w-3.5 text-[#FF2BD6]" />
            EXPORT CSV
          </a>
        </div>

        {/* Table */}
        <div className="neural-panel rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#090611] border-b border-[#FF2BD6]/20 text-[#B7A9C8] uppercase tracking-wider font-mono text-[10px]">
                <tr>
                  <th className="py-3 px-4">Return ID</th>
                  <th className="py-3 px-4">Order / Customer</th>
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Value</th>
                  <th className="py-3 px-4">Reason</th>
                  <th className="py-3 px-4">Risk / P(abusive)</th>
                  <th className="py-3 px-4">Decision</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {!data ? (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-[#766B87]">
                      Loading return requests...
                    </td>
                  </tr>
                ) : data.items.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-[#766B87]">
                      No return requests match your filters.
                    </td>
                  </tr>
                ) : (
                  data.items.map((row) => {
                    const isLocked = selectedRow?.request_code === row.request_code;
                    return (
                      <tr
                        key={row.request_code}
                        onClick={() => setSelectedRow(row)}
                        className={`cursor-pointer transition-colors ${
                          isLocked ? "bg-[#FF2BD6]/10" : "hover:bg-[#1B122B]/80"
                        }`}
                      >
                        <td className="py-3 px-4 font-mono font-semibold">
                          <Link
                            href={`/returns/${row.request_code}`}
                            className="text-[#FF2BD6] hover:underline"
                          >
                            {row.request_code}
                          </Link>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-mono text-[#F8F5FF]">{row.order_id}</div>
                          <div className="text-[11px] font-mono text-[#766B87]">{row.customer_code}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-[#F8F5FF]">{row.product_name}</div>
                          <div className="text-[11px] text-[#766B87]">{row.category}</div>
                        </td>
                        <td className="py-3 px-4 font-mono font-medium text-[#F8F5FF]">
                          ₹{row.order_value.toLocaleString()}
                        </td>
                        <td className="py-3 px-4 max-w-[230px] truncate text-[#B7A9C8]" title={row.reason_text}>
                          {row.reason_text}
                        </td>
                        <td className="py-3 px-4 font-mono">
                          <span className="font-semibold text-[#F8F5FF]">{row.risk_score.toFixed(1)}</span>
                          <span className="ml-1.5 text-[11px] text-[#766B87]">
                            ({row.confidence_score.toFixed(0)}%)
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <DecisionBadge decision={row.decision} />
                        </td>
                        <td className="py-3 px-4 font-mono text-[#B7A9C8]">{row.review_status}</td>
                        <td className="py-3 px-4 font-mono text-[#766B87]">{row.created_at.slice(0, 10)}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {data && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-[#FF2BD6]/15 bg-[#090611] text-xs text-[#B7A9C8]">
              <span className="font-mono">
                Showing page {data.page} of {data.total_pages} ({data.total} total)
              </span>
              <div className="flex gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="px-3 py-1 rounded border border-[#B026FF]/35 bg-[#130D20] text-[#F8F5FF] disabled:opacity-40 hover:border-[#FF2BD6]"
                >
                  Previous
                </button>
                <button
                  disabled={page >= data.total_pages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-3 py-1 rounded border border-[#B026FF]/35 bg-[#130D20] text-[#F8F5FF] disabled:opacity-40 hover:border-[#FF2BD6]"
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
