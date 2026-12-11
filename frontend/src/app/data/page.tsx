"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Database, Download, FileSpreadsheet, History, Upload } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { DecisionBadge } from "@/components/DecisionBadge";
import { API_BASE, apiFetch } from "@/lib/api";
import type { DatasetEntity } from "@/components/three/DataUniverse3D";

const DataUniverse3D = dynamic(
  () => import("@/components/three/DataUniverse3D").then((m) => m.DataUniverse3D),
  { ssr: false }
);

interface UploadResult {
  filename: string;
  total_rows: number;
  processed_rows: number;
  invalid_rows: number;
  columns: string[];
  missing_values: Record<string, number>;
  warnings: string[];
  preview: {
    row_index: number;
    request_code: string;
    order_value: number;
    category: string;
    reason_text: string;
    decision: string;
    risk_score: number;
    confidence_score: number;
    predicted_grievance: string;
  }[];
}

interface AuditLogItem {
  id: number;
  entity_type: string;
  entity_id: string;
  action: string;
  actor: string;
  created_at: string;
}

interface OfficialSummary {
  official_dataset?: {
    train_rows: number;
    test_rows: number;
    products: number;
    size_charts: number;
    customers: number;
    train_period: string;
    test_period: string;
    validation_period: string;
  };
}

export default function DataManagementPage() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<UploadResult | null>(null);
  const [error, setError] = useState("");
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [official, setOfficial] = useState<OfficialSummary | null>(null);

  useEffect(() => {
    apiFetch<{ logs: AuditLogItem[] }>("/api/audit-logs?limit=20")
      .then((res) => setLogs(res.logs))
      .catch(() => {});
  }, [uploadResult]);

  useEffect(() => {
    apiFetch<OfficialSummary>("/api/official/summary").then(setOfficial).catch(() => {});
  }, []);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch(`${API_BASE}/api/data/upload`, { method: "POST", body: fd });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.detail || "Upload failed");
      }
      setUploadResult((await res.json()) as UploadResult);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const downloadSampleCsv = () => {
    const sample = [
      "request_code,order_value,category,discount_pct,delivery_days,customer_tenure_days,prior_return_rate,prior_return_count,payment_method,reason_text",
      'SMP-101,1499,Ethnic Wear,10,3,18,0.0,0,UPI,"Ordered M as per chart but chest bahut tight hai"',
      'SMP-102,3899,Outerwear,40,2,140,0.65,6,COD,"Empty box delivered, dabba khali tha"',
      'SMP-103,899,Apparel,0,4,210,0.10,1,Card,"Stitching defect on collar and fabric stained"',
      'SMP-104,699,Apparel,15,5,90,0.20,1,UPI,"Return karna hai, not good."',
    ].join("\n");
    const blob = new Blob([sample], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "rt02_sample_upload.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const ds = official?.official_dataset;
  const entities: DatasetEntity[] = [
    {
      id: "TRAIN",
      label: "return_requests_train",
      rows: ds ? `${ds.train_rows.toLocaleString()} rows` : "43,068 rows",
      period: ds?.train_period || "2025-10-01 to 2026-06-30",
      schema: "Labelled training returns (fit, quality, wrong_item, abusive)",
      color: 0xd9b061,
      hex: "#B99552",
      pos: [0, 0, 0],
    },
    {
      id: "TEST",
      label: "return_requests_test",
      rows: ds ? `${ds.test_rows.toLocaleString()} rows` : "16,932 rows",
      period: ds?.test_period || "2026-07-01 to 2026-09-30",
      schema: "Unlabelled future test split (labels intentionally hidden)",
      color: 0x252725,
      hex: "#252725",
      pos: [-2.1, 0.9, 0.3],
    },
    {
      id: "PRODUCTS",
      label: "products.csv",
      rows: ds ? `${ds.products.toLocaleString()} SKUs` : "975 SKUs",
      period: "Catalogue",
      schema: "Category, subcategory, brand, fabric, fit type, available sizes",
      color: 0x69716d,
      hex: "#69716D",
      pos: [2.1, 0.85, 0.2],
    },
    {
      id: "SIZE_CHARTS",
      label: "size_charts.csv",
      rows: ds ? `${ds.size_charts.toLocaleString()} charts` : "321 charts",
      period: "Measurements",
      schema: "1,851 size-chart records linked to product fit analysis",
      color: 0x278768,
      hex: "#278768",
      pos: [-1.7, -1.1, 0.6],
    },
    {
      id: "CUSTOMERS",
      label: "customers.csv",
      rows: ds ? `${ds.customers.toLocaleString()} customers` : "20,205 customers",
      period: "Accounts",
      schema: "Customer tenure & historical-at-request return profiles",
      color: 0xb99552,
      hex: "#B99552",
      pos: [1.7, -1.05, 0.6],
    },
  ];

  return (
    <AppShell
      title="Data Universe & Batch Scoring"
      subtitle="3D schema network, RT-02 CSV batch scoring, and audit trail"
    >
      <div className="space-y-6">
        <DataUniverse3D entities={entities} />

        {ds && (
          <div className="luxury-panel border-l-4 border-l-[#D9B061] rounded-xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-[#D9B061]" />
                <h2 className="font-serif text-lg font-semibold text-[#171717]">Official RT-02 Dataset Summary</h2>
              </div>
              <span className="font-mono text-[11px] text-[#69716D]">{ds.train_period} → {ds.test_period}</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <DataStat label="Train Records" value={ds.train_rows.toLocaleString()} />
              <DataStat label="Test Records" value={ds.test_rows.toLocaleString()} />
              <DataStat label="Products" value={ds.products.toLocaleString()} />
              <DataStat label="Size Charts" value={ds.size_charts.toLocaleString()} />
              <DataStat label="Customers" value={ds.customers.toLocaleString()} />
            </div>
          </div>
        )}

        <div className="rounded-lg border border-[#F4D9A0] bg-[#F8F8F4] p-4 text-xs text-[#252725] flex items-center justify-between gap-4 flex-wrap">
          <div className="max-w-3xl">
            <strong className="text-[#C18A35]">Synthetic Demonstration Mode:</strong> Pre-loaded operational records in
            the live console are synthetic demonstration data modeled on the official RT-02 schema. Uploaded CSVs are
            scored separately without mixing into evaluation benchmarks.
          </div>
          <button
            onClick={downloadSampleCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#FFFFFF] border border-[#F4D9A0] text-[#171717] font-medium hover:border-[#D9B061]"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-[#D9B061]" />
            Download Sample CSV
          </button>
        </div>

        <form onSubmit={handleUpload} className="luxury-panel rounded-xl p-5 space-y-4">
          <h2 className="font-serif text-xl font-semibold text-[#171717]">Upload Return Requests CSV</h2>
          <p className="text-xs text-[#69716D]">
            Required columns: <code className="font-mono text-[#171717]">order_value</code>,{" "}
            <code className="font-mono text-[#171717]">reason_text</code>. Optional:{" "}
            <code className="font-mono text-[#252725]">request_code</code>,{" "}
            <code className="font-mono text-[#252725]">category</code>,{" "}
            <code className="font-mono text-[#252725]">discount_pct</code>,{" "}
            <code className="font-mono text-[#252725]">delivery_days</code>,{" "}
            <code className="font-mono text-[#252725]">customer_tenure_days</code>,{" "}
            <code className="font-mono text-[#252725]">prior_return_rate</code>,{" "}
            <code className="font-mono text-[#252725]">prior_return_count</code>,{" "}
            <code className="font-mono text-[#252725]">payment_method</code>.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="file"
              accept=".csv"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="text-xs text-[#69716D] file:mr-3 file:py-2 file:px-3.5 file:rounded-md file:border file:border-[#F4D9A0] file:text-xs file:font-semibold file:bg-[#F8F8F4] file:text-[#171717] file:cursor-pointer"
            />
            <button
              type="submit"
              disabled={!file || uploading}
              className="gold-accent-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold disabled:opacity-40 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5 text-[#D9B061]" />
              {uploading ? "Validating & Scoring..." : "Validate & Process CSV"}
            </button>
          </div>
          {error && <div className="text-xs text-[#C34D4D] font-medium">{error}</div>}
        </form>

        {uploadResult && (
          <div className="luxury-panel rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#171717]">
                <CheckCircle2 className="h-4 w-4 text-[#278768]" />
                <span>
                  Processed <span className="font-mono text-[#278768]">{uploadResult.processed_rows}</span> of{" "}
                  <span className="font-mono">{uploadResult.total_rows}</span> rows (
                  <span className="font-mono text-[#C18A35]">{uploadResult.invalid_rows}</span> invalid)
                </span>
              </div>
              <a
                href={`${API_BASE}/api/data/download`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#F4D9A0] bg-[#F8F8F4] text-xs font-semibold text-[#171717]"
              >
                <Download className="h-3.5 w-3.5 text-[#D9B061]" />
                Download Processed Results
              </a>
            </div>

            {uploadResult.warnings.length > 0 && (
              <div className="rounded-lg bg-[#C18A35]/10 border border-[#C18A35]/35 p-3 text-xs text-[#171717] space-y-1">
                {uploadResult.warnings.map((w, i) => (
                  <div key={i} className="flex items-center gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5 text-[#C18A35] shrink-0" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[#F8F8F4] border-b border-[#E7E2D8] font-mono text-[10px] text-[#69716D] uppercase">
                  <tr>
                    <th className="py-2.5 px-3">Row</th>
                    <th className="py-2.5 px-3">ID</th>
                    <th className="py-2.5 px-3">Value</th>
                    <th className="py-2.5 px-3">Grievance</th>
                    <th className="py-2.5 px-3">Risk</th>
                    <th className="py-2.5 px-3">Decision</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E2D8]">
                  {uploadResult.preview.map((row) => (
                    <tr key={row.row_index}>
                      <td className="py-2.5 px-3 font-mono text-[#69716D]">{row.row_index}</td>
                      <td className="py-2.5 px-3 font-mono font-medium text-[#171717]">{row.request_code}</td>
                      <td className="py-2.5 px-3 font-mono text-[#171717]">₹{row.order_value.toLocaleString()}</td>
                      <td className="py-2.5 px-3 capitalize text-[#69716D]">{row.predicted_grievance.replace(/_/g, " ")}</td>
                      <td className="py-2.5 px-3 font-mono font-semibold text-[#171717]">{row.risk_score.toFixed(1)}</td>
                      <td className="py-2.5 px-3"><DecisionBadge decision={row.decision} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="luxury-panel rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[#D9B061]" />
            <h2 className="font-serif text-xl font-semibold text-[#171717]">System &amp; Human Review Audit Trail</h2>
          </div>
          <div className="space-y-2 text-xs">
            {logs.length === 0 ? (
              <div className="text-[#69716D] py-3">No audit events recorded yet.</div>
            ) : (
              logs.map((l) => (
                <div key={l.id} className="flex flex-wrap justify-between gap-2 p-2.5 rounded-lg bg-[#F8F8F4] border border-[#E7E2D8]">
                  <div>
                    <span className="font-mono font-semibold text-[#171717]">{l.entity_id}</span>{" "}
                    <span className="text-[#69716D]">·</span>{" "}
                    <span className="text-[#5B4632] font-semibold">{l.action}</span>{" "}
                    <span className="text-[#69716D]">·</span>{" "}
                    <span className="text-[#69716D]">by {l.actor}</span>
                  </div>
                  <span className="font-mono text-[#69716D]">{l.created_at.slice(0, 19).replace("T", " ")}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function DataStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-3 rounded-lg bg-[#F8F8F4] border border-[#E7E2D8]">
      <div className="font-mono text-[10px] uppercase tracking-wider text-[#69716D]">{label}</div>
      <div className="mt-1 text-base font-bold font-mono tabular-nums text-[#171717]">{value}</div>
    </div>
  );
}
