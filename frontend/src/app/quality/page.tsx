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
      title="PRODUCT QUALITY // 3D SIZE-CHART LAB"
      subtitle="Holographic top-5 size-chart correction targets & genuine fit-return intelligence"
    >
      <div className="space-y-6">
        {top5.length > 0 && <ProductLab3D products={top5} />}

        {top5.length > 0 && (
          <div className="neural-panel rounded-lg p-5 space-y-3 border-l-4 border-l-[#FF2BD6]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-[#F8F5FF]">
                Official RT-02 Top-5 Size-Chart Correction Targets (Test Period Jul–Sep 2026)
              </h2>
              <span className="font-mono text-xs px-2.5 py-1 rounded bg-[#FF2BD6]/15 text-[#EDE7FF] border border-[#FF2BD6]/40">
                R2_size_chart_top5.csv
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {top5.map((t) => (
                <div key={t.product_id} className="p-3.5 rounded-lg bg-[#090611] border border-[#B026FF]/35 flex flex-col gap-1">
                  <span className="font-mono text-[10px] text-[#FF2BD6] font-bold">RANK #{t.rank}</span>
                  <span className="font-mono text-sm font-bold text-[#F8F5FF]">{t.product_id}</span>
                  <span className="text-[11px] text-[#B7A9C8]">Highest predicted genuine fit burden</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {!data ? (
          <div className="h-48 rounded-lg bg-[#130D20] border border-[#FF2BD6]/20 animate-pulse" />
        ) : (
          <>
            <div className="rounded-lg border border-[#B026FF]/35 bg-[#130D20] p-4 text-xs text-[#B7A9C8]">
              <strong className="text-[#F8F5FF]">Statistical Note:</strong> {data.disclaimer}
            </div>

            {data.alerts.length > 0 && (
              <div className="neural-panel rounded-lg p-5 space-y-3">
                <h2 className="font-display text-lg font-semibold text-[#F8F5FF]">Product Quality &amp; Sizing Alerts</h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {data.alerts.map((a, idx) => (
                    <div key={idx} className="p-4 rounded-lg bg-[#090611] border border-[#FFB547]/40 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm text-[#F8F5FF]">{a.product_name}</span>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#FFB547]">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          {a.alert_type}
                        </span>
                      </div>
                      <p className="text-xs text-[#B7A9C8]">{a.detail}</p>
                      <p className="text-xs font-medium text-[#32E6A1]">{a.recommendation}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="neural-panel rounded-lg overflow-hidden">
              <div className="p-4 border-b border-[#FF2BD6]/20 flex items-center gap-2">
                <PackageCheck className="h-5 w-5 text-[#FF2BD6]" />
                <h2 className="font-display text-lg font-semibold text-[#F8F5FF]">Catalogue Return Breakdown (Synthetic Store)</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-[#090611] border-b border-[#FF2BD6]/20 text-[#B7A9C8] uppercase font-mono text-[10px]">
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
                  <tbody className="divide-y divide-white/5">
                    {data.products.map((p) => (
                      <tr key={p.sku} className="hover:bg-[#1B122B]/80">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-[#F8F5FF]">{p.name}</div>
                          <div className="text-[11px] font-mono text-[#766B87]">{p.sku}</div>
                        </td>
                        <td className="py-3 px-4 text-[#B7A9C8]">{p.category}</td>
                        <td className="py-3 px-4 font-mono font-semibold text-[#F8F5FF]">{p.total_returns}</td>
                        <td className="py-3 px-4 font-mono text-[#FFB547] font-semibold">
                          {p.fit_returns} ({p.fit_share_pct}%)
                        </td>
                        <td className="py-3 px-4 font-mono text-[#FF426D] font-semibold">
                          {p.quality_returns} ({p.quality_share_pct}%)
                        </td>
                        <td className="py-3 px-4 font-mono text-[#B7A9C8]">{p.wrong_item_returns}</td>
                        <td className="py-3 px-4 text-[#B7A9C8] max-w-xs">{p.recommended_action}</td>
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
