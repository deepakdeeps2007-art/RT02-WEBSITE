"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Database, Server, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/api";

interface HealthInfo {
  status: string;
  app: string;
  version: string;
  problem_id: string;
  model_trained: boolean;
  model_calibrated: boolean;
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
      title="Settings & System Status"
      subtitle="Live API connectivity, database health, ML calibration state, and cost policy configuration"
    >
      <div className="space-y-6">
        {error && (
          <div className="rounded-lg border border-[#C65353]/40 bg-[#C65353]/10 p-4 text-xs text-[#C65353]">
            Backend connection failed: {error}
          </div>
        )}

        {!health ? (
          <div className="h-40 rounded-lg bg-white border border-[#DCE5E1] animate-pulse" />
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatusCard
                icon={<Server className="h-5 w-5 text-[#25845A]" />}
                label="Backend API"
                value={health.status === "ok" ? "Connected (OK)" : "Degraded"}
              />
              <StatusCard
                icon={<Database className="h-5 w-5 text-[#25845A]" />}
                label="Database Engine"
                value={`${health.database_dialect.toUpperCase()} · ${health.database_connected ? "Connected" : "Offline"}`}
              />
              <StatusCard
                icon={<ShieldCheck className="h-5 w-5 text-[#D9B061]" />}
                label="ML Model & Calibration"
                value={health.model_trained && health.model_calibrated ? "Trained & Calibrated" : "Pending"}
              />
              <StatusCard
                icon={<CheckCircle2 className="h-5 w-5 text-[#647F91]" />}
                label="Operating Mode"
                value={health.demo_mode ? "Synthetic Demo Mode" : "Production Mode"}
              />
            </div>

            <div className="bg-white border border-[#DCE5E1] rounded-lg p-5 space-y-3">
              <h2 className="font-serif text-xl font-semibold text-[#202724]">Active Policy &amp; Configuration</h2>
              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded bg-[#F1F6F4] border border-[#DCE5E1] flex justify-between">
                  <span className="text-[#68736F]">Application / Problem ID</span>
                  <span className="font-semibold text-[#202724]">{health.app} · {health.problem_id}</span>
                </div>
                <div className="p-3 rounded bg-[#F1F6F4] border border-[#DCE5E1] flex justify-between">
                  <span className="text-[#68736F]">API Version</span>
                  <span className="font-semibold text-[#202724]">v{health.version}</span>
                </div>
                <div className="p-3 rounded bg-[#F1F6F4] border border-[#DCE5E1] flex justify-between">
                  <span className="text-[#68736F]">Asymmetric Cost Ratio</span>
                  <span className="font-semibold text-[#202724]">
                    {health.wrong_block_cost}x Wrong Block : {health.missed_fraud_cost}x Missed Fraud
                  </span>
                </div>
                <div className="p-3 rounded bg-[#F1F6F4] border border-[#DCE5E1] flex justify-between">
                  <span className="text-[#68736F]">Routing Thresholds</span>
                  <span className="font-semibold text-[#202724]">
                    Approve &le; {(health.auto_approve_threshold * 100).toFixed(0)}% · Escalate &ge; {(health.escalate_threshold * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-[#68736F]">
                Security notice: Environment secrets, database credentials, and API keys are never exposed in client responses.
              </p>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}

function StatusCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="bg-white border border-[#DCE5E1] rounded-lg p-4 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-[#68736F]">{label}</span>
        {icon}
      </div>
      <div className="text-sm font-semibold text-[#202724]">{value}</div>
    </div>
  );
}
