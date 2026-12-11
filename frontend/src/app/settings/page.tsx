"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { CheckCircle2, Cpu, Database, Server, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/api";
import type { SystemModuleInfo } from "@/components/three/SystemCore3D";

const SystemCore3D = dynamic(
  () => import("@/components/three/SystemCore3D").then((m) => m.SystemCore3D),
  { ssr: false }
);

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

  const modules: SystemModuleInfo[] = health
    ? [
        {
          id: "FRONTEND",
          label: "Next.js UI",
          status: "ONLINE",
          detail: "Cyberpunk 3D WebGL UI + 11 verified routes",
          color: 0xff2bd6,
          hex: "#FF2BD6",
        },
        {
          id: "BACKEND",
          label: "FastAPI",
          status: health.status === "ok" ? "CONNECTED" : "DEGRADED",
          detail: `${health.app} API v${health.version} (${health.problem_id})`,
          color: 0x32e6a1,
          hex: "#32E6A1",
        },
        {
          id: "ML_MODEL",
          label: "ML Engine",
          status: health.model_trained ? "TRAINED" : "PENDING",
          detail: `Model ${health.model_version || "v2.0-hybrid-logreg"}`,
          color: 0xb026ff,
          hex: "#B026FF",
        },
        {
          id: "CALIBRATION",
          label: "Calibration",
          status: health.model_calibrated ? "ACTIVE" : "PENDING",
          detail: "Platt scaling for calibrated P(abusive)",
          color: 0x2675ff,
          hex: "#2675FF",
        },
        {
          id: "POLICY",
          label: "10:1 Policy",
          status: "ENFORCED",
          detail: `Approve <= ${(health.auto_approve_threshold * 100).toFixed(0)}% · Escalate >= ${(health.escalate_threshold * 100).toFixed(0)}%`,
          color: 0xff9f43,
          hex: "#FF9F43",
        },
        {
          id: "DATABASE",
          label: "Database",
          status: health.database_connected ? "CONNECTED" : "OFFLINE",
          detail: `Engine: ${health.database_dialect.toUpperCase()}`,
          color: 0xede7ff,
          hex: "#EDE7FF",
        },
      ]
    : [];

  return (
    <AppShell
      title="SYSTEM CONTROL // 3D ARCHITECTURE"
      subtitle="Live API connectivity, database health, ML calibration state, and cost policy configuration"
    >
      <div className="space-y-6">
        {error && (
          <div className="rounded-lg border border-[#FF426D]/40 bg-[#FF426D]/10 p-4 text-xs text-[#FF426D]">
            Backend connection failed: {error}
          </div>
        )}

        {!health ? (
          <div className="h-40 rounded-lg bg-[#130D20] border border-[#FF2BD6]/20 animate-pulse" />
        ) : (
          <>
            <SystemCore3D modules={modules} />

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatusCard
                icon={<Server className="h-5 w-5 text-[#32E6A1]" />}
                label="Backend API"
                value={health.status === "ok" ? "Connected (OK)" : "Degraded"}
                accent={health.status === "ok" ? "text-[#32E6A1]" : "text-[#FF426D]"}
              />
              <StatusCard
                icon={<Database className="h-5 w-5 text-[#2675FF]" />}
                label="Database Engine"
                value={`${health.database_dialect.toUpperCase()} · ${health.database_connected ? "Connected" : "Offline"}`}
                accent={health.database_connected ? "text-[#EDE7FF]" : "text-[#FF426D]"}
              />
              <StatusCard
                icon={<ShieldCheck className="h-5 w-5 text-[#B026FF]" />}
                label="ML Model & Calibration"
                value={health.model_trained && health.model_calibrated ? "Trained & Calibrated" : "Pending"}
                accent="text-[#FF2BD6]"
              />
              <StatusCard
                icon={<CheckCircle2 className="h-5 w-5 text-[#FFB547]" />}
                label="Operating Mode"
                value={health.demo_mode ? "Synthetic Demo Mode" : "Production Mode"}
                accent="text-[#FFB547]"
              />
            </div>

            <div className="neural-panel rounded-xl p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Cpu className="h-4 w-4 text-[#FF2BD6]" />
                <h2 className="font-display text-lg font-semibold text-[#F8F5FF]">
                  Active Policy &amp; Configuration (Read-Only Telemetry)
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
              <p className="text-[11px] text-[#766B87]">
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
  accent = "text-[#F8F5FF]",
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent?: string;
}) {
  return (
    <div className="neural-panel rounded-lg p-4 space-y-2">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-wider text-[#B7A9C8]">{label}</span>
        {icon}
      </div>
      <div className={`text-sm font-semibold font-mono ${accent}`}>{value}</div>
    </div>
  );
}

function ConfigRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-3.5 rounded-lg bg-[#090611] border border-[#B026FF]/25 flex justify-between gap-3">
      <span className="text-[#B7A9C8]">{label}</span>
      <span className="font-mono font-semibold text-[#F8F5FF] text-right">{value}</span>
    </div>
  );
}
