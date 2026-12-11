"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, PackageCheck } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/api";

interface ProductQualityRow {
  sku: string;
  name: string;
  category: string;
  total_orders: number;
  total_returns: number;
  fit_returns: number;
  quality_returns: number;
  wrong_item_returns: number;
  fit_share_pct: number;
  quality_share_pct: number;
  recommended_action: string;
}

interface QualityAlert {
  sku: string;
  product_name: string;
  alert_type: string;
  severity: string;
  detail: string;
  recommendation: string;
}

interface QualityData {
  products: ProductQualityRow[];
  alerts: QualityAlert[];
  disclaimer: string;
}

export default function ProductQualityPage() {
  const [data, setData] = useState<QualityData | null>(null);
  const [top5, setTop5] = useState<{ rank: number; product_id: string }[]>([]);

  useEffect(() => {
    apiFetch<QualityData>("/api/quality").then(setData).catch(() => {});
    apiFetch<{ size_chart_top5: { rank: number; product_id: string }[] }>("/api/official/summary")
      .then((res) => setTop5(res.size_chart_top5 || []))
      .catch(() => {});
  }, []);

  return (
    <AppShell
      title="PRODUCT QUALITY // SIZE-CHART INTELLIGENCE"
      subtitle="Official Top-5 size-chart correction targets and SKU-level fit/quality analytics"
    >
      <div className="space-y-6">
        {top5.length > 0 && (
          <div className="neural-panel rounded-xl p-5 space-y-4 border-l-4 border-l-[#00E5FF]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
                Official RT-02 Top-5 Size-Chart Correction Targets (43,068 Training Requests)
              </h2>
              <span className="font-mono text-[11px] text-[#00E5FF] bg-[#00E5FF]/10 border border-[#00E5FF]/30 px-2.5 py-1 rounded">
                RANKED BY GENUINE FIT RETURNS
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {top5.map((row) => (
                <div
                  key={row.product_id}
                  className="p-3.5 rounded-lg bg-[#090D18] border border-[#00E5FF]/30 text-center shadow-[0_0_14px_rgba(0,229,255,0.08)]"
                >
                  <div className="font-mono text-xs font-bold text-[#00E5FF]">RANK #{row.rank}</div>
                  <div className="font-mono text-sm font-bold text-[#F8FAFC] mt-1">{row.product_id}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!data ? (
          <div className="h-48 rounded-lg bg-[#111B2C] border border-[#00E5FF]/15 animate-pulse" />
        ) : (
          <>
            <div className="grid md:grid-cols-2 gap-4">
              {data.alerts.map((al, i) => (
                <div key={i} className="neural-panel rounded-lg p-4 space-y-2 border-l-2 border-l-[#F5B942]">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-[#F5B942] flex items-center gap-1.5">
                      <AlertTriangle className="h-4 w-4" />
                      {al.alert_type} · {al.severity}
                    </span>
                    <span className="text-xs font-mono text-[#94A3B8]">{al.sku}</span>
                  </div>
                  <div className="font-display text-base font-semibold text-[#F8FAFC]">{al.product_name}</div>
                  <p className="text-xs text-[#94A3B8]">{al.detail}</p>
                  <div className="text-xs font-medium text-[#20C997] bg-[#20C997]/10 border border-[#20C997]/25 rounded px-2.5 py-1.5">
                    Action: {al.recommendation}
                  </div>
                </div>
              ))}
            </div>

            <div className="neural-panel rounded-lg overflow-hidden">
              <div className="p-4 border-b border-[#00E5FF]/15 flex items-center gap-2">
                <PackageCheck className="h-4 w-4 text-[#00E5FF]" />
                <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">Catalogue Return &amp; Size-Chart Breakdown</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-[#090D18] border-b border-[#00E5FF]/20 text-[#94A3B8] font-mono uppercase">
                    <tr>
                      <th className="py-2.5 px-4">SKU</th>
                      <th className="py-2.5 px-4">Product</th>
                      <th className="py-2.5 px-4">Category</th>
                      <th className="py-2.5 px-4">Returns</th>
                      <th className="py-2.5 px-4">Fit Share</th>
                      <th className="py-2.5 px-4">Quality Share</th>
                      <th className="py-2.5 px-4">Size-Chart / QC Insight</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#00E5FF]/10">
                    {data.products.map((p) => (
                      <tr key={p.sku} className="hover:bg-[#172238]/60">
                        <td className="py-3 px-4 font-mono text-[#00E5FF]">{p.sku}</td>
                        <td className="py-3 px-4 font-semibold text-[#F8FAFC]">{p.name}</td>
                        <td className="py-3 px-4 text-[#94A3B8]">{p.category}</td>
                        <td className="py-3 px-4 font-mono text-[#F8FAFC]">{p.total_returns}</td>
                        <td className="py-3 px-4 font-mono font-semibold text-[#8B5CF6]">{p.fit_share_pct}%</td>
                        <td className="py-3 px-4 font-mono font-semibold text-[#F5B942]">{p.quality_share_pct}%</td>
                        <td className="py-3 px-4 text-[#94A3B8]">{p.recommended_action}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <p className="text-xs text-[#94A3B8]">{data.disclaimer}</p>
          </>
        )}
      </div>
    </AppShell>
  );
}
