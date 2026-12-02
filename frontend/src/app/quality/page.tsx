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

  useEffect(() => {
    apiFetch<QualityData>("/api/quality").then(setData).catch(() => {});
  }, []);

  return (
    <AppShell
      title="Product Size & Quality Intelligence"
      subtitle="Identifying SKUs with repeated fit or quality complaints to guide size-chart updates"
    >
      <div className="space-y-6">
        {!data ? (
          <div className="h-48 rounded-lg bg-white border border-[#DCE5E1] animate-pulse" />
        ) : (
          <>
            <div className="grid md:grid-cols-2 gap-4">
              {data.alerts.map((al, i) => (
                <div key={i} className="bg-white border border-[#C58A32]/40 rounded-lg p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#C58A32] flex items-center gap-1.5">
                      <AlertTriangle className="h-4 w-4" />
                      {al.alert_type} · {al.severity}
                    </span>
                    <span className="text-xs font-mono text-[#68736F]">{al.sku}</span>
                  </div>
                  <div className="font-serif text-lg font-semibold text-[#202724]">{al.product_name}</div>
                  <p className="text-xs text-[#68736F]">{al.detail}</p>
                  <div className="text-xs font-medium text-[#25845A] bg-[#25845A]/10 border border-[#25845A]/25 rounded px-2.5 py-1.5">
                    Action: {al.recommendation}
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white border border-[#DCE5E1] rounded-lg overflow-hidden">
              <div className="p-4 border-b border-[#DCE5E1] flex items-center gap-2">
                <PackageCheck className="h-4 w-4 text-[#D9B061]" />
                <h2 className="font-serif text-xl font-semibold text-[#202724]">Catalogue Return &amp; Size-Chart Breakdown</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-[#F1F6F4] border-b border-[#DCE5E1] text-[#68736F] uppercase">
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
                  <tbody className="divide-y divide-[#DCE5E1]/70">
                    {data.products.map((p) => (
                      <tr key={p.sku} className="hover:bg-[#F1F6F4]">
                        <td className="py-3 px-4 font-mono text-[#68736F]">{p.sku}</td>
                        <td className="py-3 px-4 font-semibold text-[#202724]">{p.name}</td>
                        <td className="py-3 px-4 text-[#68736F]">{p.category}</td>
                        <td className="py-3 px-4 text-[#202724]">{p.total_returns}</td>
                        <td className="py-3 px-4 font-semibold text-[#B0883D]">{p.fit_share_pct}%</td>
                        <td className="py-3 px-4 font-semibold text-[#C58A32]">{p.quality_share_pct}%</td>
                        <td className="py-3 px-4 text-[#202724]">{p.recommended_action}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <p className="text-xs text-[#68736F]">{data.disclaimer}</p>
          </>
        )}
      </div>
    </AppShell>
  );
}
