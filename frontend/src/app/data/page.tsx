"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Database, Download, FileSpreadsheet, History, Upload } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { DecisionBadge } from "@/components/DecisionBadge";
import { API_BASE, apiFetch } from "@/lib/api";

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
  official_model_version?: string;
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
      const res = await fetch(`${API_BASE}/api/data/upload`, {
        method: "POST",
        body: fd,
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.detail || "Upload failed");
      }
      const data = (await res.json()) as UploadResult;
      setUploadResult(data);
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

  return (
    <AppShell
      title="DATA PIPELINE // BATCH SCORING"
      subtitle="Upload RT-02 formatted CSV files, validate schema & missing values, and inspect dataset telemetry"
    >
      <div className="space-y-6">
        {official?.official_dataset && (
          <div className="neural-panel border-[#00E5FF]/30 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-[#00E5FF]" />
                <h2 className="font-heading text-base font-semibold text-[#F8FAFC]">
                  Official RT-02 Dataset Summary
                </h2>
              </div>
              <span className="font-mono text-[11px] text-[#67E8F9]">
                {official.official_dataset.train_period} → {official.official_dataset.test_period}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <DataStat label="Train Records" value={official.official_dataset.train_rows.toLocaleString()} />
              <DataStat label="Test Records" value={official.official_dataset.test_rows.toLocaleString()} />
              <DataStat label="Products" value={official.official_dataset.products.toLocaleString()} />
              <DataStat label="Size Charts" value={official.official_dataset.size_charts.toLocaleString()} />
              <DataStat label="Customers" value={official.official_dataset.customers.toLocaleString()} />
            </div>
          </div>
        )}

        <div className="rounded-lg border border-[#F5B942]/35 bg-[#F5B942]/10 p-4 text-xs text-[#F8FAFC] flex items-center justify-between gap-4 flex-wrap">
          <div className="max-w-3xl">
            <strong className="text-[#F5B942]">Synthetic Demonstration Mode:</strong> Pre-loaded operational records in
            the live console are synthetic demonstration data modeled on the official RT-02 schema. Uploaded CSVs are
            scored separately without mixing into evaluation benchmarks.
          </div>
          <button
            onClick={downloadSampleCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#172238] border border-white/15 text-[#F8FAFC] font-medium hover:border-[#00E5FF]/50 hover:text-[#00E5FF] transition-colors"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-[#00E5FF]" />
            Download Sample CSV
          </button>
        </div>

        <form onSubmit={handleUpload} className="neural-panel p-5 space-y-4">
          <h2 className="font-heading text-lg font-semibold text-[#F8FAFC]">Upload Return Requests CSV</h2>
          <p className="text-xs text-[#94A3B8]">
            Required columns: <code className="font-mono text-[#00E5FF]">order_value</code>,{" "}
            <code className="font-mono text-[#00E5FF]">reason_text</code>. Optional:{" "}
            <code className="font-mono text-[#CBD5E1]">request_code</code>,{" "}
            <code className="font-mono text-[#CBD5E1]">category</code>,{" "}
            <code className="font-mono text-[#CBD5E1]">discount_pct</code>,{" "}
            <code className="font-mono text-[#CBD5E1]">delivery_days</code>,{" "}
            <code className="font-mono text-[#CBD5E1]">customer_tenure_days</code>,{" "}
            <code className="font-mono text-[#CBD5E1]">prior_return_rate</code>,{" "}
            <code className="font-mono text-[#CBD5E1]">prior_return_count</code>,{" "}
            <code className="font-mono text-[#CBD5E1]">payment_method</code>.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="file"
              accept=".csv"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="text-xs text-[#94A3B8] file:mr-3 file:py-2 file:px-3.5 file:rounded-md file:border file:border-white/15 file:text-xs file:font-semibold file:bg-[#172238] file:text-[#F8FAFC] hover:file:border-[#00E5FF]/50 file:cursor-pointer"
            />
            <button
              type="submit"
              disabled={!file || uploading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#00E5FF] text-[#060810] text-xs font-semibold hover:bg-[#67E8F9] disabled:opacity-40 transition-colors cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              {uploading ? "Validating & Scoring..." : "Validate & Process CSV"}
            </button>
          </div>
          {error && <div className="text-xs text-[#F05268] font-medium">{error}</div>}
        </form>

        {uploadResult && (
          <div className="neural-panel p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#F8FAFC]">
                <CheckCircle2 className="h-4 w-4 text-[#20C997]" />
                <span>
                  Processed <span className="font-mono text-[#20C997]">{uploadResult.processed_rows}</span> of{" "}
                  <span className="font-mono">{uploadResult.total_rows}</span> rows (
                  <span className="font-mono text-[#F5B942]">{uploadResult.invalid_rows}</span> invalid)
                </span>
              </div>
              <a
                href={`${API_BASE}/api/data/download`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#00E5FF]/40 bg-[#00E5FF]/10 text-xs font-semibold text-[#67E8F9] hover:bg-[#00E5FF]/20 transition-colors"
              >
                <Download className="h-3.5 w-3.5" />
                Download Processed Results
              </a>
            </div>

            {uploadResult.warnings.length > 0 && (
              <div className="rounded-lg bg-[#F5B942]/10 border border-[#F5B942]/30 p-3 text-xs text-[#F8FAFC] space-y-1">
                {uploadResult.warnings.map((w, i) => (
                  <div key={i} className="flex items-center gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5 text-[#F5B942] shrink-0" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[#0D1424] border-b border-white/10 font-mono text-[11px] text-[#94A3B8] uppercase">
                  <tr>
                    <th className="py-2.5 px-3">Row</th>
                    <th className="py-2.5 px-3">ID</th>
                    <th className="py-2.5 px-3">Value</th>
                    <th className="py-2.5 px-3">Grievance</th>
                    <th className="py-2.5 px-3">Risk</th>
                    <th className="py-2.5 px-3">Decision</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {uploadResult.preview.map((row) => (
                    <tr key={row.row_index} className="hover:bg-[#172238]/60 transition-colors">
                      <td className="py-2.5 px-3 font-mono text-[#94A3B8]">{row.row_index}</td>
                      <td className="py-2.5 px-3 font-mono font-medium text-[#00E5FF]">{row.request_code}</td>
                      <td className="py-2.5 px-3 font-mono tabular-nums text-[#F8FAFC]">
                        ₹{row.order_value.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 capitalize text-[#CBD5E1]">
                        {row.predicted_grievance.replace(/_/g, " ")}
                      </td>
                      <td className="py-2.5 px-3 font-mono tabular-nums font-semibold text-[#F8FAFC]">
                        {row.risk_score.toFixed(1)}
                      </td>
                      <td className="py-2.5 px-3">
                        <DecisionBadge decision={row.decision} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="neural-panel p-5 space-y-3">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[#8B5CF6]" />
            <h2 className="font-heading text-lg font-semibold text-[#F8FAFC]">System &amp; Human Review Audit Trail</h2>
          </div>
          <div className="space-y-2 text-xs">
            {logs.length === 0 ? (
              <div className="text-[#94A3B8] py-3">No audit events recorded yet.</div>
            ) : (
              logs.map((l) => (
                <div
                  key={l.id}
                  className="flex flex-wrap justify-between gap-2 p-2.5 rounded-lg bg-[#0D1424] border border-white/10"
                >
                  <div>
                    <span className="font-mono font-semibold text-[#00E5FF]">{l.entity_id}</span>{" "}
                    <span className="text-[#64748B]">·</span>{" "}
                    <span className="text-[#F5B942] font-semibold">{l.action}</span>{" "}
                    <span className="text-[#64748B]">·</span>{" "}
                    <span className="text-[#94A3B8]">by {l.actor}</span>
                  </div>
                  <span className="font-mono text-[#94A3B8]">{l.created_at.slice(0, 19).replace("T", " ")}</span>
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
    <div className="p-3 rounded-lg bg-[#0D1424] border border-white/10">
      <div className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">{label}</div>
      <div className="mt-1 text-base font-bold font-mono tabular-nums text-[#F8FAFC]">{value}</div>
    </div>
  );
}
