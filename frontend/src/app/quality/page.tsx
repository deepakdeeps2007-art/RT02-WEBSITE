"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { AlertTriangle, PackageCheck } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/api";

const ProductLab3D = dynamic(
  () => import("@/components/three/ProductLab3D").then((m) => m.ProductLab3D),
  { ssr: false }
);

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
      title="Product Quality & Size-Chart Lab"
      subtitle="3D top-5 size-chart correction targets & genuine fit-return intelligence"
    >
      <div className="space-y-6">
        {top5.length > 0 && <ProductLab3D products={top5} />}

        {top5.length > 0 && (
          <div className="luxury-panel rounded-lg p-5 space-y-3 border-l-4 border-l-[#D9B061]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif text-xl font-semibold text-[#171717]">
                Official RT-02 Top-5 Size-Chart Correction Targets (Test Period Jul–Sep 2026)
              </h2>
              <span className="font-mono text-xs px-2.5 py-1 rounded bg-[#F8F8F4] text-[#171717] border border-[#E5D1A8]">
                R2_size_chart_top5.csv
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {top5.map((t) => (
                <div key={t.product_id} className="p-3.5 rounded-lg bg-[#F8F8F4] border border-[#E5D1A8] flex flex-col gap-1">
                  <span className="font-mono text-[10px] text-[#B99552] font-bold">RANK #{t.rank}</span>
                  <span className="font-mono text-sm font-bold text-[#171717]">{t.product_id}</span>
                  <span className="text-[11px] text-[#69716D]">Highest predicted genuine fit burden</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {!data ? (
          <div className="h-48 rounded-lg bg-[#FFFFFF] border border-[#E8EDE9] animate-pulse" />
        ) : (
          <>
            <div className="rounded-lg border border-[#E5D1A8] bg-[#F8F8F4] p-4 text-xs text-[#69716D]">
              <strong className="text-[#171717]">Statistical Note:</strong> {data.disclaimer}
            </div>

            {data.alerts.length > 0 && (
              <div className="luxury-panel rounded-lg p-5 space-y-3">
                <h2 className="font-serif text-xl font-semibold text-[#171717]">Product Quality &amp; Sizing Alerts</h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {data.alerts.map((a, idx) => (
                    <div key={idx} className="p-4 rounded-lg bg-[#F8F8F4] border border-[#C18A35]/35 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm text-[#171717]">{a.product_name}</span>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#C18A35]">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          {a.alert_type}
                        </span>
                      </div>
                      <p className="text-xs text-[#69716D]">{a.detail}</p>
                      <p className="text-xs font-medium text-[#278768]">{a.recommendation}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="luxury-panel rounded-lg overflow-hidden">
              <div className="p-4 border-b border-[#E8EDE9] flex items-center gap-2">
                <PackageCheck className="h-5 w-5 text-[#D9B061]" />
                <h2 className="font-serif text-xl font-semibold text-[#171717]">Catalogue Return Breakdown (Synthetic Store)</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-[#F8F8F4] border-b border-[#E8EDE9] text-[#69716D] uppercase font-mono text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Product (SKU)</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Returns</th>
                      <th className="py-3 px-4">Fit Issues</th>
                      <th className="py-3 px-4">Quality Issues</th>
                      <th className="py-3 px-4">Wrong Item</th>
                      <th className="py-3 px-4">Recommended Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8EDE9]">
                    {data.products.map((p) => (
                      <tr key={p.sku} className="hover:bg-[#F8F8F4]">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-[#171717]">{p.name}</div>
                          <div className="text-[11px] font-mono text-[#69716D]">{p.sku}</div>
                        </td>
                        <td className="py-3 px-4 text-[#69716D]">{p.category}</td>
                        <td className="py-3 px-4 font-mono font-semibold text-[#171717]">{p.total_returns}</td>
                        <td className="py-3 px-4 font-mono text-[#C18A35] font-semibold">
                          {p.fit_returns} ({p.fit_share_pct}%)
                        </td>
                        <td className="py-3 px-4 font-mono text-[#C34D4D] font-semibold">
                          {p.quality_returns} ({p.quality_share_pct}%)
                        </td>
                        <td className="py-3 px-4 font-mono text-[#69716D]">{p.wrong_item_returns}</td>
                        <td className="py-3 px-4 text-[#69716D] max-w-xs">{p.recommended_action}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
