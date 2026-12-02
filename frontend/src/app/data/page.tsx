"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Download, FileSpreadsheet, Upload } from "lucide-react";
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

export default function DataManagementPage() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<UploadResult | null>(null);
  const [error, setError] = useState("");
  const [logs, setLogs] = useState<AuditLogItem[]>([]);

  useEffect(() => {
    apiFetch<{ logs: AuditLogItem[] }>("/api/audit-logs?limit=20")
      .then((res) => setLogs(res.logs))
      .catch(() => {});
  }, [uploadResult]);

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
      title="Data Management & CSV Batch Scoring"
      subtitle="Upload RT-02 formatted CSV files, validate schema/missing values, and score returns"
    >
      <div className="space-y-6">
        <div className="bg-[#D9B061]/15 border border-[#D9B061]/50 rounded-lg p-4 text-xs text-[#202724] flex items-start justify-between gap-4 flex-wrap">
          <div>
            <strong>Synthetic Demonstration Mode:</strong> All pre-loaded records in RETURNIQ are synthetic demonstration data
            modeled on the official RT-02 schema. Uploaded CSVs are scored separately without mixing into evaluation benchmarks.
          </div>
          <button
            onClick={downloadSampleCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white border border-[#DCE5E1] text-[#202724] font-semibold hover:border-[#D9B061]"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-[#B0883D]" />
            Download Sample CSV
          </button>
        </div>

        <form onSubmit={handleUpload} className="bg-white border border-[#DCE5E1] rounded-lg p-5 space-y-4">
          <h2 className="font-serif text-xl font-semibold text-[#202724]">Upload Return Requests CSV</h2>
          <p className="text-xs text-[#68736F]">
            Required columns: <code>order_value</code>, <code>reason_text</code>. Optional: <code>request_code</code>,{" "}
            <code>category</code>, <code>discount_pct</code>, <code>delivery_days</code>, <code>customer_tenure_days</code>,{" "}
            <code>prior_return_rate</code>, <code>prior_return_count</code>, <code>payment_method</code>.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="file"
              accept=".csv"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="text-xs file:mr-3 file:py-2 file:px-3 file:rounded-md file:border file:border-[#DCE5E1] file:text-xs file:font-semibold file:bg-[#F1F6F4] file:text-[#202724] hover:file:bg-[#e5eeea]"
            />
            <button
              type="submit"
              disabled={!file || uploading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#D9B061] text-[#202724] text-xs font-semibold hover:bg-[#c99e4e] disabled:opacity-50"
            >
              <Upload className="h-3.5 w-3.5" />
              {uploading ? "Validating & Scoring..." : "Validate & Process CSV"}
            </button>
          </div>
          {error && <div className="text-xs text-[#C65353] font-medium">{error}</div>}
        </form>

        {uploadResult && (
          <div className="bg-white border border-[#DCE5E1] rounded-lg p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#202724]">
                <CheckCircle2 className="h-4 w-4 text-[#25845A]" />
                Processed {uploadResult.processed_rows} of {uploadResult.total_rows} rows ({uploadResult.invalid_rows} invalid)
              </div>
              <a
                href={`${API_BASE}/api/data/download`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#DCE5E1] bg-[#F1F6F4] text-xs font-semibold text-[#202724] hover:border-[#D9B061]"
              >
                <Download className="h-3.5 w-3.5 text-[#B0883D]" />
                Download Processed Results
              </a>
            </div>

            {uploadResult.warnings.length > 0 && (
              <div className="rounded bg-[#C58A32]/10 border border-[#C58A32]/35 p-3 text-xs text-[#202724] space-y-1">
                {uploadResult.warnings.map((w, i) => (
                  <div key={i} className="flex items-center gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5 text-[#C58A32]" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[#F1F6F4] border-b border-[#DCE5E1] text-[#68736F] uppercase">
                  <tr>
                    <th className="py-2 px-3">Row</th>
                    <th className="py-2 px-3">ID</th>
                    <th className="py-2 px-3">Value</th>
                    <th className="py-2 px-3">Grievance</th>
                    <th className="py-2 px-3">Risk</th>
                    <th className="py-2 px-3">Decision</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCE5E1]/70">
                  {uploadResult.preview.map((row) => (
                    <tr key={row.row_index}>
                      <td className="py-2 px-3 text-[#68736F]">{row.row_index}</td>
                      <td className="py-2 px-3 font-medium text-[#202724]">{row.request_code}</td>
                      <td className="py-2 px-3 text-[#202724]">₹{row.order_value.toLocaleString()}</td>
                      <td className="py-2 px-3 capitalize text-[#68736F]">{row.predicted_grievance.replace(/_/g, " ")}</td>
                      <td className="py-2 px-3 font-semibold text-[#202724]">{row.risk_score.toFixed(1)}</td>
                      <td className="py-2 px-3"><DecisionBadge decision={row.decision} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="bg-white border border-[#DCE5E1] rounded-lg p-5 space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[#202724]">System &amp; Human Review Audit Trail</h2>
          <div className="space-y-1.5 text-xs">
            {logs.map((l) => (
              <div key={l.id} className="flex flex-wrap justify-between gap-2 p-2.5 rounded bg-[#F1F6F4] border border-[#DCE5E1]">
                <div>
                  <span className="font-semibold text-[#202724]">{l.entity_id}</span> ·{" "}
                  <span className="text-[#B0883D] font-semibold">{l.action}</span> ·{" "}
                  <span className="text-[#68736F]">by {l.actor}</span>
                </div>
                <span className="text-[#68736F]">{l.created_at.slice(0, 19).replace("T", " ")}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
