"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Cpu, Database, Server, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/api";

interface HealthInfo {
  status: string;
  app: string;
  version: string;
  problem_id: string;
  model_trained: boolean;
  model_calibrated: boolean;
  model_version?: string;
  database_connected: boolean;
  database_dialect: string;
  demo_mode: boolean;
  wrong_block_cost: number;
  missed_fraud_cost: number;
  auto_approve_threshold: number;
  escalate_threshold: number;
}

export default function SettingsStatusPage() {
  const [health, setHealth] = useState<HealthInfo | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<HealthInfo>("/api/health")
      .then(setHealth)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <AppShell
      title="SYSTEM STATUS // SETTINGS"
      subtitle="Live API connectivity, database health, ML calibration state, and cost policy configuration"
    >
      <div className="space-y-6">
        {error && (
          <div className="rounded-lg border border-[#F05268]/40 bg-[#F05268]/10 p-4 text-xs text-[#F05268]">
            Backend connection failed: {error}
          </div>
        )}

        {!health ? (
          <div className="h-40 rounded-lg bg-[#111B2C] border border-white/10 animate-pulse" />
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatusCard
                icon={<Server className="h-5 w-5 text-[#20C997]" />}
                label="Backend API"
                value={health.status === "ok" ? "Connected (OK)" : "Degraded"}
                accent={health.status === "ok" ? "text-[#20C997]" : "text-[#F05268]"}
              />
              <StatusCard
                icon={<Database className="h-5 w-5 text-[#00E5FF]" />}
                label="Database Engine"
                value={`${health.database_dialect.toUpperCase()} · ${health.database_connected ? "Connected" : "Offline"}`}
                accent={health.database_connected ? "text-[#00E5FF]" : "text-[#F05268]"}
              />
              <StatusCard
                icon={<ShieldCheck className="h-5 w-5 text-[#8B5CF6]" />}
                label="ML Model & Calibration"
                value={health.model_trained && health.model_calibrated ? "Trained & Calibrated" : "Pending"}
                accent="text-[#C4B5FD]"
              />
              <StatusCard
                icon={<CheckCircle2 className="h-5 w-5 text-[#F5B942]" />}
                label="Operating Mode"
                value={health.demo_mode ? "Synthetic Demo Mode" : "Production Mode"}
                accent="text-[#F5B942]"
              />
            </div>

            <div className="neural-panel p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Cpu className="h-4 w-4 text-[#00E5FF]" />
                <h2 className="font-heading text-lg font-semibold text-[#F8FAFC]">
                  Active Policy &amp; Configuration
                </h2>
              </div>
              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                <ConfigRow label="Application / Problem ID" value={`${health.app} · ${health.problem_id}`} />
                <ConfigRow
                  label="API & Model Version"
                  value={`v${health.version}${health.model_version ? ` · ${health.model_version}` : ""}`}
                />
                <ConfigRow
                  label="Asymmetric Cost Ratio"
                  value={`${health.wrong_block_cost}x Wrong Block : ${health.missed_fraud_cost}x Missed Fraud`}
                />
                <ConfigRow
                  label="Routing Thresholds"
                  value={`Approve <= ${(health.auto_approve_threshold * 100).toFixed(0)}% · Escalate >= ${(health.escalate_threshold * 100).toFixed(0)}%`}
                />
              </div>
              <p className="text-[11px] text-[#94A3B8]">
                Security notice: Environment secrets, database credentials, and API keys are never exposed in client
                responses.
              </p>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}

function StatusCard({
  icon,
  label,
  value,
  accent = "text-[#F8FAFC]",
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent?: string;
}) {
  return (
    <div className="neural-panel p-4 space-y-2">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">{label}</span>
        {icon}
      </div>
      <div className={`text-sm font-semibold font-mono ${accent}`}>{value}</div>
    </div>
  );
}

function ConfigRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-3.5 rounded-lg bg-[#0D1424] border border-white/10 flex justify-between gap-3">
      <span className="text-[#94A3B8]">{label}</span>
      <span className="font-mono font-semibold text-[#F8FAFC] text-right">{value}</span>
    </div>
  );
}
